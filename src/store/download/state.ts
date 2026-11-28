interface InitState {
  downloadList: LX.Download.ListItem[]
  isLoaded: boolean
}

const state: InitState = {
  downloadList: [],
  isLoaded: false,
}

export { state }
