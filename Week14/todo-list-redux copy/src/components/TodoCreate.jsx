import {useState} from 'react'
import {useDispatch, useSelector} from 'react-redux'
import {addTodo, selectIsSaving} from '../features/todosSlice'

const TodoCreate = () => {
  const dispatch = useDispatch()
  const isSaving = useSelector(selectIsSaving)
  // The input's text is still local state, and that is still right. Nobody
  // else needs to know what you are halfway through typing.
  const [title, setTitle] = useState('')

  const handleChange = (event) => {
    setTitle(event.target.value)
  }

  // One dispatch. The thunk talks to the server, and the slice's
  // extraReducers handle pending / fulfilled / rejected.
  const handleSubmit = (event) => {
    event.preventDefault()
    if (!title.trim()) return

    const result = dispatch(addTodo(title))
    // only clear the input if the save actually worked
    if (addTodo.fulfilled.match(result)) {
      setTitle('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
      <input
        type="text"
        value={title}
        onChange={handleChange}
        placeholder="What needs doing?"
        className="flex-1 border border-gray-300 rounded px-3 py-2"
      />
      <button
        disabled={isSaving}
        className="bg-blue-900 text-white px-5 py-2 rounded disabled:opacity-50"
      >
        {isSaving ? 'Adding...' : 'Add'}
      </button>
    </form>
  )
}

export default TodoCreate
