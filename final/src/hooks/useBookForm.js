import {useState} from 'react'

// form stuff shared by the add + edit forms
const useBookForm = (startValues, validate) => {
  const [values, setValues] = useState(startValues)
  const [touched, setTouched] = useState({})

  // re-checked every time you type
  const errors = validate(values)

  const showError = (field) => {
    return touched[field] ? errors[field] : undefined
  }

  // one handler for every input
  const handleChange = (event) => {
    const {name, value} = event.target
    // only digits allowed (or empty, so you can still backspace everything)
    // if its a anything else except a number, then do not update the state and do not allow it to be typed in
    const isPageField = name === 'current_page' || name === 'total_pages'
    if (isPageField && !/^\d*$/.test(value)) {
      return
    }
    setValues({
      ...values,
      [name]: value,
    })
  }

  const handleBlur = (event) => {
    setTouched({
      ...touched,
      [event.target.name]: true,
    })
  }

  // submit = show every error
  // marks every field as touched
  const touchAll = () => {
    const all = {}
    Object.keys(values).forEach((field) => {
      all[field] = true
    })
    setTouched(all)
  }

  // clear the box. This is only possible BECAUSE the input is controlled.
  const reset = () => {
    setValues(startValues)
    setTouched({})
  }

  // the props every <Input> needs
  // edit form passes its own id
  const fieldProps = (name, id = name) => ({
    id,
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: showError(name),
  })

  return {values, errors, fieldProps, touchAll, reset}
}

export default useBookForm
