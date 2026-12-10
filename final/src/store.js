import {configureStore} from '@reduxjs/toolkit'
import booksReducer from './features/booksSlice'

// one slice, same shape as the todo list. state.books is everything the
// books slice owns.
export const store = configureStore({
  reducer: {
    books: booksReducer,
  },
})
