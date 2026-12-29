import { Fragment } from 'react'

import {
  ContextMenu,
  ContextMenuItem,
  Grid,
  ModuleHeader,
  useModalStore
} from '@lifeforge/ui'

import CoddeTimeDailyHourTrendChart from './components/CoddeTimeDailyHourTrendChart'
import CodeTimeActivityCalendar from './components/CodeTimeActivityCalendar'
import CodeTimeStatistics from './components/CodeTimeStatistics'
import CodeTimeTimeChart from './components/CodeTimeTimeChart'
import CodeTimeTopEntries from './components/CodeTimeTopEntries'
import IngestTokenModal from './modals/IngestTokenModal'

export default function CodeTime() {
  const { open } = useModalStore()

  return (
    <>
      <ModuleHeader
        trailing={
          <ContextMenu>
            <ContextMenuItem
              icon="tabler:clock"
              label="Manage Schedule"
              onClick={() => {}}
            />
            <ContextMenuItem
              icon="tabler:key"
              label="ingestToken"
              onClick={() => open(IngestTokenModal, {})}
            />
          </ContextMenu>
        }
      />
      <Grid
        gap="sm"
        mb="xl"
        minWidth="0"
        templateCols={{ base: 1, lg: 2 }}
        width="100%"
      >
        <CodeTimeStatistics />
        <CodeTimeActivityCalendar />
        {['projects', 'languages'].map(type => (
          <Fragment key={type}>
            <CodeTimeTimeChart type={type as 'projects' | 'languages'} />
            <CodeTimeTopEntries type={type as 'projects' | 'languages'} />
          </Fragment>
        ))}
        <CoddeTimeDailyHourTrendChart />
      </Grid>
    </>
  )
}
