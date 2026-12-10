import {useSelector} from 'react-redux'
import BookItem from './BookItem'
import EmptyState from './EmptyState'
import { Book } from "griddy-icons"
import {selectReadingBooks} from '../features/booksSlice'

const BookList = () => {
  // no props: we ask the store for the books still being read
  const books = useSelector(selectReadingBooks)
  const activeCount = books.length

  const renderedBooks = books.map((book) => {
    return (
      <BookItem key={book.id} book={book} />
    )
  })

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Book size={24}  />
        <h1 className="text-xl font-bold">My Books</h1>
      </div>
        {books.length === 0 && (
          <EmptyState message="No books in progress. Click + Add book to start one." />
        )}
      {renderedBooks}

        <p className="mt-6 text-sm text-gray-500">
        {activeCount} {activeCount === 1 ? 'book' : 'books'} to read
      </p>
    </div>
  )
}

export default BookList
