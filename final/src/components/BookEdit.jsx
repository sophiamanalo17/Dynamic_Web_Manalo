import {useState} from 'react'
import { TrashAlt } from "griddy-icons";
import {validateBook} from '../validateBook'
import Input from './Input'
import useBookForm from '../hooks/useBookForm'

const BookEdit = (props) => {
  const {book, onSubmit, onDelete} = props
  // start the input at the book's CURRENT title, so editing means changing
  // what is there rather than retyping it
  // String() so pages act like typed text, same as the add form
  // form stuff comes from useBookForm (same as the add form)
  const {values, errors, fieldProps, touchAll} = useBookForm({
    title: book.title,
    author: book.author || '',
    current_page: String(book.current_page),
    total_pages: String(book.total_pages),
  }, validateBook)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  // ids need the book id so two open edit forms don't clash
  const idFor = (field) => `${field}-${book.id}`

  const handleSubmit = async (event) => {
    event.preventDefault()

    touchAll()

    if (Object.keys(errors).length > 0) {
      return
    }

    //if user inputs number grater than total pages, then the book is done
    // NOTE: we can't just do book.done = true here. book is a prop, so changing it
    // doesn't save to the server or make React re-render. Instead we cap the page
    // at the total and send it up -- App sees current_page >= total_pages and
    // saves the book as done.
    const currentPage = Number(values.current_page) > Number(values.total_pages)
      ? values.total_pages
      : values.current_page

    // form stays open with your edits if the save fails
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      await onSubmit(book.id, values.title, currentPage, values.total_pages, values.author)
    } catch (err) {
      console.error(err)
      setSubmitError('Could not save that. Your changes are still here -- try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = () => {
    onDelete(book.id)
  }

  // same layout as the add form
  return (
    <form onSubmit={handleSubmit} noValidate className="py-3 grid grid-cols-1 sm:grid-cols-[minmax(0,3fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2 mb-6 items-start">
      {/* 2nd part = the id */}
      <Input
        {...fieldProps('title', idFor('title'))}
        label="Title"
      />
      <Input
        {...fieldProps('current_page', idFor('current_page'))}
        label="Current page"
        inputMode="numeric"
      />
      <Input
        {...fieldProps('total_pages', idFor('total_pages'))}
        label="Total pages"
        inputMode="numeric"
      />
      <Input
        {...fieldProps('author', idFor('author'))}
        label="Author"
        className="sm:col-span-3"
      />
      {submitError && (
        <p className="sm:col-span-3 rounded bg-red-50 p-3 text-sm text-red-700">{submitError}</p>
      )}
      <div className="sm:col-span-3 flex justify-end gap-2 text-sm">
        <button type="button" onClick={handleDelete} className="text-red-600">
            <TrashAlt size={24}  />
          </button>
        <button
          disabled={isSubmitting}
          className="bg-blue-900 text-white px-4 py-2 rounded text-sm rounded-full disabled:opacity-50"
        >
          {isSubmitting ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  )
}

export default BookEdit
