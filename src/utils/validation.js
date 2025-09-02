import { z } from 'zod'

/**
 * Email validation schema
 */
export const emailSchema = z
  .string()
  .min(1, { message: 'Email is required' })
  .email({ message: 'Invalid email address' })

/**
 * Password validation schema
 */
export const passwordSchema = z
  .string()
  .min(8, { message: 'Password must be at least 8 characters' })
  .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
  .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
  .regex(/[0-9]/, { message: 'Password must contain at least one number' })

/**
 * Login form validation schema
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { message: 'Password is required' })
})

/**
 * Registration form validation schema
 */
export const registerSchema = z.object({
  name: z.string().min(1, { message: 'Name is required' }),
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, { message: 'Please confirm your password' })
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
})

/**
 * Reset password form validation schema
 */
export const resetPasswordSchema = z.object({
  password: passwordSchema,
  confirmPassword: z.string().min(1, { message: 'Please confirm your password' })
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
})

/**
 * Profile form validation schema
 */
export const profileSchema = z.object({
  name: z.string().min(1, { message: 'Name is required' }),
  email: emailSchema
})

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Whether email is valid
 */
export const isValidEmail = (email) => {
  return emailSchema.safeParse(email).success
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} Validation result with success and error message
 */
export const validatePassword = (password) => {
  const result = passwordSchema.safeParse(password)
  return {
    success: result.success,
    error: result.success ? null : result.error.errors[0].message
  }
}

/**
 * Validate form data against a schema
 * @param {Object} data - Form data to validate
 * @param {z.ZodSchema} schema - Zod schema to validate against
 * @returns {Object} Validation result with success and errors
 */
export const validateForm = (data, schema) => {
  const result = schema.safeParse(data)
  return {
    success: result.success,
    errors: result.success ? {} : result.error.flatten().fieldErrors
  }
}

