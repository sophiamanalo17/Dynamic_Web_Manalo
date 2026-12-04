import {createSlice, createAsyncThunk} from '@reduxjs/toolkit'
import * as api from '../api'

//the thunks
//createAsyncThunk takes a type prefix string and a function that returns a promise. 
//it hands you back something you can dispatch, then it dispatches THREE actions on ur behalf
// as the promise moves (pending, fulfilled, rejected).

//what you return from the function is what will be in the action.payload of the fulfilled action.

export const fetchTodos = createAsyncThunk('todos/fetchTodos', async () => {
  return await api.fetchTodos()
})

export const addTodo = createAsyncThunk('todos/addTodo', async (title, {rejectWithValue}) => {
  //server sends back whole todo with ID
  try {
    return await api.createTodo(title)
  } catch (err) {
    if (err.response) {
      return rejectWithValue(`The server refused that todo (${err.response.status}).`)
    }
    return rejectWithValue('Could not save your todo. Is `npm run server` running?')
  }
})

export const removeTodo = createAsyncThunk('todos/removeTodo', async (id) => {
  await api.deleteTodo(id)
  //server returns nothing useful here so we just return the id so the reducer can remove it from state
  return id
})

export const updateTodo = createAsyncThunk('todos/updateTodo', async ({todo}) => {
    return await api.updateTodo(todo)
  }
)

export const toggleTodo = createAsyncThunk('todos/toggleTodo', async (todo) => {
  return await api.updateTodo({...todo, done: !todo.done})
})

const todosSlice = createSlice({
  name: 'todos',

  // Three things, and only one of them is the todos. isLoading and error
  // describe the REQUEST, not the data. Keep an eye on them today: by the
  // end of the hour we will be setting them by hand from three different
  // components, and that is the problem next class solves.
  initialState: {
    items: [],
    isLoading: true,
    isSaving: false,
    // I picked a list of the ids that have a request in flight, so each row can ask
    // "is my id in here?" and only that row's checkbox gets disabled. The other
    // option was a saving flag on each todo in items, but that mixes the request's
    // status into the server's data and gets wiped when the server sends the todo back.
    savingIds: [],
    error: null,
  },

  reducers: {},

  //every reducer we did last class was really a response to a request. 
  //extraReducers is for actions that this slice did not define
  //the threee each thunk dispatches. 'builder' gives you addCase, which takes the action 
  //and the reducer that answers it 

  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.items = action.payload
        state.isLoading = false
        state.error = null
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.isLoading = false
        state.error = 'Could not reach the server. Is `npm run server` running?'
        
      })

      /////

      .addCase(addTodo.pending, (state) => {
        state.isSaving = true
        state.error = null
      })
      .addCase(addTodo.fulfilled, (state, action) => {
        state.items.push(action.payload)
        state.isSaving = false
        state.error = null
      })
      .addCase(addTodo.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload
      })


      ////


      .addCase(removeTodo.pending, (state, action) => {
        state.isSaving = true
        state.error = null
      })
      .addCase(removeTodo.fulfilled, (state, action) => {
        const id = action.payload
        state.items = state.items.filter((todo) => todo.id !== id)
        state.isSaving = false
        state.error = null
      })
      .addCase(removeTodo.rejected, (state) => {
        state.isSaving = false
        state.error = 'Could not reach the server. Is `npm run server` running?'
      })

      ////

      .addCase(updateTodo.pending, (state) => {
        state.isSaving = true
        state.error = null
      })
      .addCase(updateTodo.fulfilled, (state, action) => {
        const updated = action.payload
        const todo = state.items.find((item) => item.id === updated.id)

        if (todo) {
          todo.title = updated.title
        }
        state.isSaving = false
        state.error = null
      })
      .addCase(updateTodo.rejected, (state) => {
        state.isSaving = false
        state.error = 'Could not reach the server. Is `npm run server` running?'
      })

      ////

      .addCase(toggleTodo.pending, (state, action) => {
        state.savingIds.push(action.meta.arg.id)
        state.error = null
      })
      .addCase(toggleTodo.fulfilled, (state, action) => {
        const updated = action.payload
        const todo = state.items.find((item) => item.id === updated.id)

        if (todo) {
          todo.done = updated.done
        }
        state.savingIds = state.savingIds.filter((id) => id !== updated.id)
      })
      .addCase(toggleTodo.rejected, (state, action) => {
        state.savingIds = state.savingIds.filter((id) => id !== action.meta.arg.id)
        state.error = 'Could not reach the server. Is `npm run server` running?'
      })
  }
})

export const selectTodos = (state) => state.todos.items
export const selectIsLoading = (state) => state.todos.isLoading
export const selectIsSaving = (state) => state.todos.isSaving
export const selectError = (state) => state.todos.error
export const selectTodoCount = (state) => state.todos.items.length
export const selectRemainingCount = (state) =>
  state.todos.items.filter((todo) => !todo.done).length
export const selectIsTodoSaving = (state, id) => state.todos.savingIds.includes(id)

export default todosSlice.reducer
