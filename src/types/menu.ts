export enum MenuType {
  Directory = 1,
  Menu = 2,
  Button = 3,
  Link = 4,
}

export interface Menu {
  id: string
  parent_id: string
  name: string
  type: MenuType
  path: string
  sort: number
  children?: Menu[]
}
