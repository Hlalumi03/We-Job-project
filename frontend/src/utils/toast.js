import React, { ReactNode } from 'react'
import { Check, AlertCircle, X } from 'lucide-react'
import toast from 'react-hot-toast'

export const notifySuccess = (message) => {
  toast.custom((t) => (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
      <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-green-800 font-medium">{message}</p>
      </div>
      <button
        onClick={() => toast.dismiss(t.id)}
        className="text-green-600 hover:text-green-700"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  ))
}

export const notifyError = (message) => {
  toast.custom((t) => (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-red-800 font-medium">{message}</p>
      </div>
      <button
        onClick={() => toast.dismiss(t.id)}
        className="text-red-600 hover:text-red-700"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  ))
}

export const notifyInfo = (message) => {
  toast.custom((t) => (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-blue-800 font-medium">{message}</p>
      </div>
      <button
        onClick={() => toast.dismiss(t.id)}
        className="text-blue-600 hover:text-blue-700"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  ))
}
