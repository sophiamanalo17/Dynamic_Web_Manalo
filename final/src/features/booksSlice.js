import {createSlice, createAsyncThunk, createSelector} from '@reduxjs/toolkit'
import * as api from '../api'

const SERVER_DOWN = 'Could not reach the server. Is `npm run server` running?'

// ---------------------------------- the thunks
// createAsyncThunk takes a type prefix and a function that returns a promise.
// It dispatches THREE actions for us as the promise moves:
// pending, fulfilled, rejected. Whatever we return ends up in action.payload
// of the fulfilled action.

export const fetchBooks = createAsyncThunk('books/fetchBooks', async () => {
  return await api.fetchBooks()
})

export const addBook = createAsyncThunk(
  'books/addBook',
  async ({title, current_page, total_pages, author}, {rejectWithValue}) => {
    // server sends back the whole book, WITH an id
    try {
      return await api.createBook(title, current_page, total_pages, author)
    } catch (err) {
      if (err.response) {
        return rejectWithValue(`The server refused that book (${err.response.status}).`)
      }
      return rejectWithValue('Could not save your book. Is `npm run server` running?')
    }
  }
)

export const removeBook = createAsyncThunk('books/removeBook', async (id) => {
  await api.deleteBook(id)
  // server sends nothing useful back, so return the id so the reducer
  // knows which book to take out
  return id
})

// getState lets the thunk look up the whole book itself, so the component
// only has to send what changed. PUT replaces, so we send ALL of it.
export const editBook = createAsyncThunk(
  'books/editBook',
  async ({id, title, current_page, total_pages, author}, {getState}) => {
    const book = getState().books.items.find((book) => book.id === id)
    // reached the last page = finished
    const done = Number(current_page) >= Number(total_pages)
    return await api.updateBook({
      ...book,
      title,
      author,
      // Number() because inputs hand us strings like "120"
      current_page: Number(current_page),
      total_pages: Number(total_pages),
      done,
      // stamp today's date when the book gets finished
      finished_date: done ? new Date().toISOString() : null,
    })
  }
)

// checkbox: flip done. false -> true, true -> false (so you can undo a finish)
export const toggleFinished = createAsyncThunk('books/toggleFinished', async (book) => {
  const done = !book.done
  return await api.updateBook({
    ...book,
    done,
    // checking the box = finished the book, so jump to the last page
    current_page: done ? book.total_pages : 0,
    // stamp today's date when the box gets checked, clear it if unchecked
    finished_date: done ? new Date().toISOString() : null,
  })
})

// swap the book the server sent back into our list
const replaceBook = (state, updated) => {
  const index = state.items.findIndex((book) => book.id === updated.id)
  if (index !== -1) {
    state.items[index] = updated
  }
}

const booksSlice = createSlice({
  name: 'books',

  // only items is the books. isLoading, isSaving, savingIds and error
  // describe the REQUESTS, not the data.
  initialState: {
    items: [],
    isLoading: true,
    isSaving: false,
    // ids of books with a checkbox request in flight, so only THAT row's
    // checkbox gets disabled
    savingIds: [],
    error: null,
  },

  reducers: {},

  // extraReducers answers actions this slice did not define: the three
  // each thunk dispatches. builder.addCase takes the action and the reducer.
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.items = action.payload
        state.isLoading = false
      })
      .addCase(fetchBooks.rejected, (state) => {
        state.isLoading = false
        state.error = SERVER_DOWN
      })

      ////

      .addCase(addBook.pending, (state) => {
        state.isSaving = true
        state.error = null
      })
      .addCase(addBook.fulfilled, (state, action) => {
        state.items.push(action.payload)
        state.isSaving = false
      })
      .addCase(addBook.rejected, (state) => {
        // the form shows its own message, so no page-wide error here
        state.isSaving = false
      })

      ////

      .addCase(removeBook.pending, (state) => {
        state.isSaving = true
        state.error = null
      })
      .addCase(removeBook.fulfilled, (state, action) => {
        const id = action.payload
        state.items = state.items.filter((book) => book.id !== id)
        state.isSaving = false
      })
      .addCase(removeBook.rejected, (state) => {
        state.isSaving = false
        state.error = SERVER_DOWN
      })

      ////

      .addCase(editBook.pending, (state) => {
        state.isSaving = true
        state.error = null
      })
      .addCase(editBook.fulfilled, (state, action) => {
        replaceBook(state, action.payload)
        state.isSaving = false
      })
      .addCase(editBook.rejected, (state) => {
        // the edit form shows its own message and keeps your changes
        state.isSaving = false
      })

      ////

      .addCase(toggleFinished.pending, (state, action) => {
        // action.meta.arg is whatever we passed to the thunk: the book
        state.savingIds.push(action.meta.arg.id)
        state.error = null
      })
      .addCase(toggleFinished.fulfilled, (state, action) => {
        replaceBook(state, action.payload)
        state.savingIds = state.savingIds.filter((id) => id !== action.payload.id)
      })
      .addCase(toggleFinished.rejected, (state, action) => {
        state.savingIds = state.savingIds.filter((id) => id !== action.meta.arg.id)
        state.error = SERVER_DOWN
      })
  },
})

// ---------------------------------- selectors
export const selectBooks = (state) => state.books.items
export const selectIsLoading = (state) => state.books.isLoading
export const selectIsSaving = (state) => state.books.isSaving
export const selectError = (state) => state.books.error
export const selectIsBookSaving = (state, id) => state.books.savingIds.includes(id)

// filter() makes a NEW array every time. createSelector remembers the last
// answer and only re-filters when the books actually change, so components
// don't re-render for nothing.
export const selectReadingBooks = createSelector([selectBooks], (books) =>
  books.filter((book) => !book.done)
)
export const selectFinishedBooks = createSelector([selectBooks], (books) =>
  books.filter((book) => book.done)
)

export default booksSlice.reducer
