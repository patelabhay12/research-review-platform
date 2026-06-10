"use client"

import { useState, use } from "react"
import { importArticles } from "@/app/actions/import"
import { UploadCloud, CheckCircle2, AlertCircle, FileSpreadsheet, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function ImportPage({ params }: { params: Promise<{ projectId: string }> }) {
  const resolvedParams = use(params)
  const projectId = resolvedParams.projectId

  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setError(null)
      setResult(null)
    }
  }

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setError(null)

    const formData = new FormData()
    formData.append("file", file)

    const res = await importArticles(projectId, formData)
    
    if (res.success) {
      setResult(res.data)
    } else {
      setError(res.error)
    }
    
    setUploading(false)
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Import Articles</h1>
        <p className="mt-2 text-slate-500">Upload an Excel (.xlsx) file containing PubMed or standard literature export data.</p>
      </div>

      {!result ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-8">
            <div className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${file ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'}`}>
              <FileSpreadsheet className={`w-12 h-12 mx-auto mb-4 ${file ? 'text-indigo-600' : 'text-slate-400'}`} />
              {file ? (
                <div>
                  <p className="text-lg font-medium text-slate-900">{file.name}</p>
                  <p className="text-sm text-slate-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  <button onClick={() => setFile(null)} className="text-sm text-indigo-600 font-medium hover:underline mt-4">
                    Choose a different file
                  </button>
                </div>
              ) : (
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Click to upload or drag and drop</h3>
                  <p className="text-sm text-slate-500 mt-2">XLSX, XLS, or CSV (max. 10MB)</p>
                  <input
                    type="file"
                    className="hidden"
                    accept=".xlsx, .xls, .csv"
                    id="file-upload"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="file-upload" className="mt-6 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer">
                    Browse Files
                  </label>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-6 p-4 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-rose-800">Upload Failed</h4>
                  <p className="text-sm text-rose-600 mt-1">{error}</p>
                </div>
              </div>
            )}
          </div>
          
          <div className="px-8 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="bg-indigo-600 text-white hover:bg-indigo-700 flex items-center gap-2"
            >
              {uploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  Import Data
                </>
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-emerald-200 overflow-hidden">
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Import Successful</h2>
            <p className="text-slate-500 mb-8">{result.message}</p>

            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-8">
              <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                <div className="text-emerald-800 text-sm font-semibold mb-1">Successfully Imported</div>
                <div className="text-3xl font-bold text-emerald-600">{result.successfulRows}</div>
              </div>
              <div className="bg-rose-50 rounded-lg p-4 border border-rose-100">
                <div className="text-rose-800 text-sm font-semibold mb-1">Failed / Skipped</div>
                <div className="text-3xl font-bold text-rose-600">{result.failedRows}</div>
              </div>
            </div>

            {result.errors && result.errors.length > 0 && (
              <div className="max-w-2xl mx-auto mb-8 text-left bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500" />
                    Row-Level Errors ({result.errors.length}{result.failedRows > 50 ? '+' : ''})
                  </h3>
                </div>
                <div className="max-h-48 overflow-y-auto p-0">
                  <ul className="divide-y divide-slate-100">
                    {result.errors.map((err: any, i: number) => (
                      <li key={i} className="px-4 py-2 text-sm flex items-start gap-3">
                        <span className="font-mono text-xs font-medium text-slate-500 mt-0.5 min-w-[50px]">Row {err.rowNumber}</span>
                        <span className="text-slate-700">{err.errorMessage}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-4">
              <Button variant="outline" onClick={() => { setFile(null); setResult(null); }}>
                Import Another
              </Button>
              <Link href={`/dashboard/projects/${projectId}/articles`}>
                <Button className="bg-indigo-600 text-white hover:bg-indigo-700 flex items-center gap-2">
                  View Articles
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
