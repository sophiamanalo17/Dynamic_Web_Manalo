import {useState} from 'react'
import {useDispatch, useSelector} from 'react-redux'
import BookEdit from './BookEdit'
import {removeBook, editBook, toggleFinished, selectIsBookSaving} from '../features/booksSlice'
import { Edit } from "griddy-icons";


const BookItem = (props) => {
  const {book} = props
  const dispatch = useDispatch()
  // is THIS row's checkbox waiting on the server?
  const isSaving = useSelector((state) => selectIsBookSaving(state, book.id))
  // THIS one belongs here. Whether this row is showing its edit form is
  // nobody else's business -- App does not care, the other rows do not care.
  const [showEdit, setShowEdit] = useState(false)

  const handleEditClick = () => {
    setShowEdit(!showEdit)
  }

  const handleFinish = () => {
    // NOTE: don't change book.done here -- book is a prop. The thunk flips
    // done, saves it to the server, and the slice updates the store.
    dispatch(toggleFinished(book))
  }

  const handleSubmit = async (id, newTitle, newCurrentPage, newTotalPages, newAuthor) => {
    // unwrap() throws if the thunk was rejected, so BookEdit's try/catch
    // still shows its error and the form only closes if the save worked
    await dispatch(
      editBook({id, title: newTitle, current_page: newCurrentPage, total_pages: newTotalPages, author: newAuthor})
    ).unwrap()
    // close the form once the edit has gone up
    setShowEdit(false)
  }

  const handleDelete = (id) => {
    dispatch(removeBook(id))
  }

  if (showEdit) {
    return <BookEdit book={book} onSubmit={handleSubmit} onDelete={handleDelete} />
  }

  return (
    <div className="flex items-center justify-between border-b border-gray-200 py-3">
      <label className="flex items-center gap-3">
        {/* if book finished is done then undo (and also crossout) but if not then display finish */}
        {/* === true so a book with no done field is still a plain false, not undefined */}
        <input
          type="checkbox"
          checked={book.done === true}
          disabled={isSaving}
          onChange={handleFinish}
        />
        {/* if book is done strikethrough */}
        {/* title on top, author underneath */}
        <div className="flex flex-col">
          <span className={book.done ? 'text-gray-400 line-through' : ''}>
            {book.title}
          </span>
          {book.author && <span className="text-sm italic text-gray-500">by {book.author}</span>}
        </div>
      </label>

      {/* grouped the edit & prog bar together */}
      <div className="flex items-center gap-3">
      {/* documentation from https://react.dev/reference/react-dom/components/progress */}
      {/* relative = the box the text gets positioned inside */}
      <div className="relative w-40 h-5">
        {/* appearance-none turns off the browser's built-in bar so our colors show.
            track (empty part) = gray-300, same as the input borders
            fill = gray-400, a bit darker so you can see progress */}
        <progress
          value={book.current_page}
          max={book.total_pages}
          className="w-full h-full appearance-none rounded-full overflow-hidden bg-gray-300
            [&::-webkit-progress-bar]:bg-gray-300
            [&::-webkit-progress-value]:bg-gray-400
            [&::-moz-progress-bar]:bg-gray-400"
        />
        
        {/* absolute inset-0 = stretch the text over the whole bar, then center it */}
        <span className="absolute inset-0 flex items-center justify-center text-xs">
          {book.current_page}/{book.total_pages}
        </span>
      </div>
      <div className="flex gap-3 text-sm">
        <button onClick={handleEditClick} className="text-gray-700">
          <Edit size={24}  />
        </button>
      </div>
      </div>
    </div>
  )
}

export default BookItem
