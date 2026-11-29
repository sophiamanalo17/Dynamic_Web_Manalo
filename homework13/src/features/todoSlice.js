// I would use useReducer, because this app has one list with several kinds of changes 
// (load, add, edit, delete, toggle), and a reducer keeps all of that logic in one place
// without the setup of Redux. The todos only get passed down two components 
// (App → TodoList → TodoItem), so passing props is easy and Context isn't needed yet. 
// That would change if lots of components in different parts of the app needed the todos, 
// which would call for Context, or if the app grew to many pieces of shared state like 
// todos, favourites, users and filters, which is when Redux becomes worth it.


import {createSlice, createSelector} from '@reduxjs/toolkit'
import {updateTodo} from '../api'

const todoSlice = createSlice({
  name: 'todos',

  initialState: {
    items: [],
    isLoading: true,
    error: null,
  },

  reducers: {
    // the server answered, replace the list with what was sent back
    todosLoaded(state, action) {
      state.items = action.payload
      state.isLoading = false
      state.error = null
    },
    loadingFailed(state, action) {
      state.error = action.payload
      state.isLoading = false
    },
    // the payload is the todo the SERVER sent back, with its ID already on it
    // We are not inventing IDs on this side
    todoAdded(state, action) {
      state.items.push(action.payload)
    },
    todoRemoved(state, action) {
      const id = action.payload
      state.items = state.items.filter((todo) => todo.id !== id)
    },
    todoUpdated(state, action) {
      const updated = action.payload
      const todo = state.items.find((item) => item.id === updated.id)

      if (todo) {
        //immer again, change the one we found and leave the rest alone
        todo.title = updated.title
        todo.done = updated.done
      }
    },
  },
})

// export all actions to store for export
export const {todosLoaded, loadingFailed, todoAdded, todoRemoved, todoUpdated} =
  todoSlice.actions

// define selectors here instead of obn the fly in the component
// NOTE that state is like store state once we are out of defining the slice
// write this the same way you would if is wad in a component file
export const selectTodos = (state) => state.todos.items
export const selectIsLoading = (state) => state.todos.isLoading
export const selectError = (state) => state.todos.error
export const selectTodoCount = (state) => state.todos.items.length
// the count is NOT state -- it is worked out from the items we already have
export const selectRemainingCount = (state) =>
  state.todos.items.filter((todo) => !todo.done).length

export const selectActiveTodos = createSelector([selectTodos], (items) =>
  items.filter((todo) => !todo.done)
)
export const selectFinishedTodos = createSelector([selectTodos], (items) =>
  items.filter((todo) => todo.done)
)

export default todoSlice.reducer
