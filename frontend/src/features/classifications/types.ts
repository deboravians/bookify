export type Classification = {
  id: string
  code: string
  title: string
}

export type ClassificationInput = Pick<Classification, 'code' | 'title'>
