import { useReducer } from 'react'

import { flowReducer, initialState } from './ui/flow'
import { EntryScreen } from './ui/screens/EntryScreen'
import { FlowStage } from './ui/screens/FlowStage'

function App() {
  const [state, dispatch] = useReducer(flowReducer, initialState)

  // The entry screen has its own layout and notice.
  if (state.step === 'entry') {
    return <EntryScreen onStart={() => dispatch({ type: 'START' })} />
  }

  // Every other step shares the body stage, so the body stays on screen and
  // zooms instead of reloading between steps.
  return <FlowStage state={state} dispatch={dispatch} />
}

export default App
