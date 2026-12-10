import {useState} from 'react'
import {useDispatch, useSelector} from 'react-redux'
import {addBook, selectIsSaving} from '../features/booksSlice'
import {validateBook} from '../validateBook'
import Input from './Input'
import useBookForm from '../hooks/useBookForm'

// blank form
const EMPTY = {
  title: '',
  author: '',
  current_page: '',
  total_pages: '',
}

//another piece that works to tell users errors if certain condition (other than blur happens)
const validate = (values) => {
  const errors = validateBook(values)
  // can't have read more pages than the book has, so don't add it
  if (values.total_pages !== '' && Number(values.current_page) > Number(values.total_pages)) {
    errors.current_page = "You can't be past the last page."
  }
  return errors
}

const BookCreate = (props) => {
  // onCreated just lets App close the pop-up. The saving goes through the store.
  const {onCreated} = props
  const dispatch = useDispatch()
  const isSubmitting = useSelector(selectIsSaving)

  //stuff used in this component
  // form stuff comes from useBookForm
  const {values, errors, fieldProps, touchAll, reset} = useBookForm(EMPTY, validate)
  const [submitError, setSubmitError] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()

    // submit = show every error
    touchAll()

    if (Object.keys(errors).length > 0) {
      return
    }

    // wait for the server before clearing. if it fails, typing stays.
    // isSubmitting comes from the store now: addBook.pending sets it,
    // fulfilled/rejected clear it
    setSubmitError(null)
    try {
      // unwrap() hands back the new book, or throws whatever rejectWithValue gave
      await dispatch(addBook(values)).unwrap()
      // clear the box. This is only possible BECAUSE the input is controlled.
      reset()
      if (onCreated) onCreated()
    } catch (message) {
      console.error(message)
      setSubmitError(`${message} Your typing is still here -- try again.`)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-[minmax(0,3fr)_minmax(0,1fr)_minmax(0,1fr)] gap-3 items-start">
      {/* fieldProps fills in the usual input props */}
      <Input
        {...fieldProps('title')}
        label="Title"
        required
        placeholder="What book are you reading?"
        inputClassName="text-base"
      />
      <Input
        {...fieldProps('current_page')}
        label="Current page"
        required
        inputMode="numeric"
        placeholder="0"
        inputClassName="text-base"
      />
      <Input
        {...fieldProps('total_pages')}
        label="Total pages"
        required
        inputMode="numeric"
        placeholder="432"
        inputClassName="text-base"
      />
      {/* col-span-3 = stretch across all 3 columns, so author gets its own line */}
      <Input
        {...fieldProps('author')}
        label="Author"
        required
        placeholder="Who wrote it?"
        className="sm:col-span-3"
        inputClassName="text-base"
      />
      {submitError && (
        <p className="sm:col-span-3 rounded bg-red-50 p-3 text-sm text-red-700">{submitError}</p>
      )}
      {/* col-span-3 again so the button fills the whole width of the modal */}
      {/* disabled while saving = no double-click copies */}
      <button
        disabled={isSubmitting}
        className="sm:col-span-3 mt-2 bg-cyan-900 text-white px-5 py-2 rounded-full disabled:opacity-50"
      >
        {isSubmitting ? 'Saving...' : 'Add'}
      </button>
    </form>
  )
}

export default BookCreate
