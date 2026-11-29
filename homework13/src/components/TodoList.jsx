import {useSelector} from 'react-redux'
import TodoItem from './TodoItem'
import {selectActiveTodos, selectFinishedTodos} from '../features/todoSlice'

const TodoList = () => {
  const activeTodos = useSelector(selectActiveTodos)
  const finishedTodos = useSelector(selectFinishedTodos)

  const renderedActive = activeTodos.map((todo) => {
    return <TodoItem key={todo.id} todo={todo} />
  })

  const renderedFinished = finishedTodos.map((todo) => {
    return <TodoItem key={todo.id} todo={todo} />
  })

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2">To do</h2>
      {activeTodos.length === 0 ? (
        <p className="text-gray-500 py-3">All done!</p>
      ) : (
        <div>{renderedActive}</div>
      )}
      {finishedTodos.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-2 text-gray-500">
            Finished ({finishedTodos.length})
          </h2>
          <div>{renderedFinished}</div>
        </div>
      )}
    </div>
  )
}

export default TodoList
