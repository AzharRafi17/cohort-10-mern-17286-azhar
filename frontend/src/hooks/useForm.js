// Small form helper shared by Log In and Sign Up:
// keeps field values, validation errors, the API error and the "submitting" flag.
import { useState } from 'react';
import getErrorMessage from '../api/getErrorMessage';

/**
 * @param {Object} initialValues - starting value of every field
 * @param {(values: Object) => Object} validate - returns { field: message } for invalid fields
 * @param {(values: Object) => Promise<void>} onValidSubmit - called only when validation passes
 */
export default function useForm(initialValues, validate, onValidSubmit) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setApiError('');

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onValidSubmit(values);
    } catch (error) {
      setApiError(getErrorMessage(error));
      setSubmitting(false);
    }
  }

  return { values, errors, apiError, submitting, handleChange, handleSubmit };
}
