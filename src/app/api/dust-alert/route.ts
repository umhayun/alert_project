import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import { RawAlertItem } from 'utils/CommonData'
import { toDate } from 'utils/CommonFunction'
import { prisma } from 'lib/prisma'

type ApiResponse = {
  response: { 
    body: {
    totalCount: number
    items: RawAlertItem[]
    }
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const year      = searchParams.get('year') ?? new Date().getFullYear().toString()
  const pageNo    = searchParams.get('pageNo') ?? '1'
  const numOfRows = searchParams.get('numOfRows') ?? '50'

  const serviceKey = process.env.NEXT_SERVICE_KEY
  const dataApi    = process.env.NEXT_PUBLIC_DATA_API

  if (!serviceKey || !dataApi) {
    return NextResponse.json({ error: 'API 키 또는 URL이 설정되지 않았습니다.' }, { status: 500 })
  }

  try {
    const response = await axios.get<ApiResponse>(dataApi, {
      params: { year, pageNo, numOfRows, returnType: 'json', serviceKey },
    })
    const { totalCount, items } = response.data.response.body
    upsertToDB(items).catch((err) =>
      console.error('[dust-alert] DB upsert 실패:', err)
    )

    return NextResponse.json({ totalCount, items })
  } catch (err) {
    console.error('Dust API Error:', err)
    return NextResponse.json({ error: '데이터 조회 실패' }, { status: 500 })
  }
}

export async function upsertToDB(items: RawAlertItem[]) {
  for (const item of items) {
    const sn = parseInt(item.sn, 10)
    if (isNaN(sn)) continue

    await prisma.alert.upsert({
      where: { sn },
      update: {
        dataDate:     toDate(item.dataDate),
        districtName: item.districtName,
        moveName:     item.moveName,
        itemCode:     item.itemCode,
        issueGbn:     item.issueGbn,
      },
      create: {
        sn,
        dataDate:     toDate(item.dataDate),
        districtName: item.districtName,
        moveName:     item.moveName,
        itemCode:     item.itemCode,
        issueGbn:     item.issueGbn,
      },
    })

    if (item.issueDate) {
      const existing = await prisma.issueInfo.findFirst({ where: { sn } })
      if (existing) {
        await prisma.issueInfo.update({
          where: { issueId: existing.issueId },
          data: {
            issueDate: toDate(item.issueDate, item.issueTime),
            issueTime: item.issueTime,
            issueVal:  item.issueVal,
          },
        })
      } else {
        await prisma.issueInfo.create({
          data: {
            sn,
            issueDate: toDate(item.issueDate, item.issueTime),
            issueTime: item.issueTime,
            issueVal:  item.issueVal,
          },
        })
      }
    }

    if (item.clearDate && item.clearDate.trim() !== '') {
      const existing = await prisma.clearInfo.findFirst({ where: { sn } })
      if (existing) {
        await prisma.clearInfo.update({
          where: { clearId: existing.clearId },
          data: {
            clearDate: toDate(item.clearDate, item.clearTime),
            clearTime: item.clearTime,
            clearVal:  item.clearVal,
          },
        })
      } else {
        await prisma.clearInfo.create({
          data: {
            sn,
            clearDate: toDate(item.clearDate, item.clearTime),
            clearTime: item.clearTime,
            clearVal:  item.clearVal,
          },
        })
      }
    }
  }
}
