
import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import { prisma } from 'lib/prisma'  
import { RawAlertItem } from 'utils/CommonData'

type ApiResponse = {
  response: { 
    body: {
    totalCount: number
    items: RawAlertItem[]
    }
  }
}

function toDate(dateStr: string, timeStr?: string): Date | null {
  if (!dateStr || dateStr.trim() === '') return null
  const base = dateStr.trim()
  const time = timeStr?.trim() || '00:00'
  const dt = new Date(`${base}T${time}:00`)
  return isNaN(dt.getTime()) ? null : dt
}

async function collectYear(year: number): Promise<{ saved: number; skipped: number }> {
  const serviceKey = process.env.NEXT_SERVICE_KEY!
  const dataApi    = process.env.NEXT_PUBLIC_DATA_API!

  const firstRes = await axios.get<ApiResponse>(dataApi, {
    params: { year, pageNo: 1, numOfRows: 1, returnType: 'json', serviceKey },
  })
  const totalCount = firstRes.data.response.body.totalCount
  if (totalCount === 0) return { saved: 0, skipped: 0 }
  const fullRes = await axios.get<ApiResponse>(dataApi, {
    params: { year, pageNo: 1, numOfRows: totalCount, returnType: 'json', serviceKey },
  })
  const items = fullRes.data.response.body.items ?? []

  let saved = 0
  let skipped = 0

  for (const item of items) {
    const sn = parseInt(item.sn, 10)
    if (isNaN(sn)) { skipped++; continue }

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

    saved++
  }

  return { saved, skipped }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const years: number[] = body.years ?? [new Date().getFullYear()]
    console.log(years)
    const summary: Record<number, { saved: number; skipped: number }> = {}

    for (const year of years) {
      console.log(`[dust-collect] collecting year: ${year}`)
      summary[year] = await collectYear(year)
      console.log(`[dust-collect] year ${year} done:`, summary[year])
    }

    return NextResponse.json({ ok: true, summary })
  } catch (err) {
    console.error('[dust-collect] error:', err)
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const year     = searchParams.get('year')
  const district = searchParams.get('district')
  const itemCode = searchParams.get('itemCode')

  try {
    const alerts = await prisma.alert.findMany({
      where: {
        ...(year && {
          dataDate: {
            gte: new Date(`${year}-01-01`),
            lte: new Date(`${year}-12-31`),
          },
        }),
        ...(district && district !== '전체' && {
          districtName: { contains: district },
        }),
        ...(itemCode && itemCode !== 'ALL' && {
          itemCode,
        }),
      },
      include: {
        issueInfos: true,
        clearInfos: true,
      },
      orderBy: { sn: 'desc' },
    })

    return NextResponse.json({ total: alerts.length, items: alerts })
  } catch (err) {
    console.error('[dust-collect GET] error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}