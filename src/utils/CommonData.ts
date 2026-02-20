export type RawAlertItem = {
  sn: string
  dataDate: string
  districtName: string
  moveName: string
  itemCode: string
  issueGbn: string
  issueDate: string
  issueTime: string
  issueVal: string
  clearDate: string
  clearTime: string
  clearVal: string
}

export type DbAlertItem = {
  sn: number
  dataDate: string | null
  districtName: string | null
  moveName: string | null
  itemCode: string | null
  issueGbn: string | null
  issueInfos: { issueDate: string | null; issueTime: string | null; issueVal: string | null }[]
  clearInfos: { clearDate: string | null; clearTime: string | null; clearVal: string | null }[]
}


export type YearStat = {
  year: string
  pm25Avg: number
  pm10Avg: number
  total: number
}

export type RegionStat = {
  region: string
  count: number
  color: string
}