import {useState, useEffect} from 'react'
import {useSelector, useDispatch} from 'react-redux'
import BookCreate from './components/BookCreate'
import CreateModal from './components/CreateModal'
import BookList from './components/BookList'
import FinishedList from './components/FinishedList'
import BookFilter from './components/BookFilter'
import EmptyState from './components/EmptyState'
import {
  fetchBooks,
  selectBooks,
  selectReadingBooks,
  selectFinishedBooks,
  selectIsLoading,
  selectError,
} from './features/booksSlice'

const App = () => {
  const dispatch = useDispatch()
  // the books and the request status now live in the store, not in App
  const books = useSelector(selectBooks)
  const readingBooks = useSelector(selectReadingBooks)
  const finishedBooks = useSelector(selectFinishedBooks)
  const isLoading = useSelector(selectIsLoading)
  const error = useSelector(selectError)

  // these stay local: they are about what this screen is showing, and only
  // App and its direct children care
  // is the "add a book" pop-up open? starts closed
  const [showCreate, setShowCreate] = useState(false)
  // which lists to show: 'all', 'current', or 'finished'
  const [filter, setFilter] = useState('all')

  // one dispatch. The thunk talks to the server; the slice's extraReducers
  // handle pending / fulfilled / rejected.
  useEffect(() => {
    dispatch(fetchBooks())
  }, [dispatch])

  return (
    <div className="max-w-3xl mx-auto p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">My Reading List</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-cyan-900 text-white px-5 py-2 rounded-full"
        >
          + Add book
        </button>
      </div>

      {/* only show the pop-up when showCreate is true */}
      {showCreate && (
        <CreateModal title="Add a book" onClose={() => setShowCreate(false)}>
          {/* BookCreate saves through the store itself; it just tells us when
              it's done so we can close the pop-up */}
          <BookCreate onCreated={() => setShowCreate(false)} />
        </CreateModal>
      )}
      {isLoading && <p className="text-gray-500">Loading your books...</p>}

      {error && (
        <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>
      )}

      {!isLoading && !error && books.length === 0 ? (
        <EmptyState message="Nothing yet. Click + Add book to start." />
      ) : (
        <>
          <BookFilter
            filter={filter}
            onChange={setFilter}
            // one number per button. The keys match the button names exactly
            counts={{
              all: books.length,
              current: readingBooks.length,
              finished: finishedBooks.length,
            }}
          />
          {/* current list shows on "all" or "current" */}
          {filter !== 'finished' && <BookList />}
          {/* finished list shows on "finished" (even if empty, so you see the
              "nothing yet" message), or on "all" when there's at least one */}
          {(filter === 'finished' || (filter === 'all' && finishedBooks.length > 0)) && (
            <FinishedList />
          )}
        </>
      )}
    </div>
  )
}

export default App
