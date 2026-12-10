import React from 'react'
import ReactDOM from 'react-dom/client'
import {Provider} from 'react-redux'
import './index.css'
import App from './App'
import {store} from './store'

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(
  <React.StrictMode>
    {/* every component inside can now reach the store with useSelector
        and useDispatch, no props needed */}
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
)
