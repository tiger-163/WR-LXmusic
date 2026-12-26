import { createStyle } from '@/utils/tools'

export default createStyle({
  container: {
    paddingTop: 4,
    paddingLeft: 0,
    paddingRight: 0,
    paddingBottom: 14,
    alignItems: 'stretch',
    width: '100%',
  },
  label: {
    width: 44,
    textAlign: 'center',
  },
  content: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    marginTop: 2,
  },
  list: {
    width: '100%',
    flexDirection: 'column',
    paddingTop: 6,
  },
})
