import { useState } from 'react'
import { useTurbo } from '../context/useTurbo'

export default function ArweaveStorage() {
  const { turbo, turboError, isInitializing } = useTurbo()
  const [textData, setTextData] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [txId, setTxId] = useState(null)
  const [error, setError] = useState(null)

  const extractTxId = (result) => {
    // The SDK may return the id at different paths depending on version
    return result?.id || result?.dataItem?.id || null
  }

  const handleTextUpload = async () => {
    if (!turbo || !textData) return
    setUploading(true)
    setError(null)
    setTxId(null)

    try {
      // Use Blob — the SDK's upload() method natively handles Blob in browser
      const blob = new Blob([textData], { type: 'text/plain' })
      const result = await turbo.upload({
        data: blob,
        dataItemOpts: {
          tags: [
            { name: 'Content-Type', value: 'text/plain' },
            { name: 'App-Name', value: 'Permaweb-Zero' },
          ],
        },
      })
      const id = extractTxId(result)
      if (id) setTxId(id)
    } catch (err) {
      console.error('Upload error:', err)
      setError(err.message || 'Failed to upload data')
    } finally {
      setUploading(false)
    }
  }

  const handleFileUpload = async () => {
    if (!turbo || !file) return
    setUploading(true)
    setError(null)
    setTxId(null)

    try {
      // Pass the File object directly — it extends Blob, so the SDK handles it
      const result = await turbo.upload({
        data: file,
        dataItemOpts: {
          tags: [
            { name: 'Content-Type', value: file.type || 'application/octet-stream' },
            { name: 'App-Name', value: 'Permaweb-Zero' },
          ],
        },
      })
      const id = extractTxId(result)
      if (id) setTxId(id)
    } catch (err) {
      console.error('Upload error:', err)
      setError(err.message || 'Failed to upload file')
    } finally {
      setUploading(false)
    }
  }

  if (turboError) {
    return (
      <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 mt-6">
        <h3 className="font-semibold mb-2">Turbo Initialization Error</h3>
        <p>{turboError}</p>
      </div>
    )
  }

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center mt-12">
        <div className="text-white/60 flex items-center gap-3">
          <svg className="animate-spin h-5 w-5 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Initializing Turbo SDK…
        </div>
      </div>
    )
  }

  if (!turbo) {
    return null // Not connected or still initializing
  }

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 mt-6 shadow-xl max-w-2xl mx-auto w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-400">
          Arweave Storage
        </h2>
      </div>

      {/* Text Upload Section */}
      <div className="space-y-4 mb-8">
        <h3 className="text-lg font-semibold text-white/90">Upload Text</h3>
        <textarea
          value={textData}
          onChange={(e) => setTextData(e.target.value)}
          placeholder="Enter text to store permanently on Arweave..."
          className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-white placeholder-white/40 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all min-h-[120px]"
          disabled={uploading}
        />
        <button
          onClick={handleTextUpload}
          disabled={!textData || uploading}
          className="px-6 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-medium rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-purple-500/25"
        >
          {uploading ? 'Uploading…' : 'Upload Text'}
        </button>
      </div>

      <div className="h-px bg-white/10 w-full mb-8" />

      {/* File Upload Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white/90">Upload File</h3>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          className="block w-full text-sm text-white/70
            file:mr-4 file:py-2 file:px-4
            file:rounded-xl file:border-0
            file:text-sm file:font-semibold
            file:bg-indigo-500/20 file:text-indigo-300
            hover:file:bg-indigo-500/30 transition-all cursor-pointer"
          disabled={uploading}
        />
        <button
          onClick={handleFileUpload}
          disabled={!file || uploading}
          className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white font-medium rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-indigo-500/25"
        >
          {uploading ? 'Uploading…' : 'Upload File'}
        </button>
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-500/20 border border-red-500/50 text-red-200 rounded-xl">
          {error}
        </div>
      )}

      {txId && (
        <div className="mt-6 p-4 bg-green-500/20 border border-green-500/50 text-green-200 rounded-xl">
          <p className="font-semibold mb-2">Upload Successful!</p>
          <div className="flex flex-col gap-2">
            <span className="text-sm opacity-80">Transaction ID:</span>
            <code className="bg-black/30 p-2 rounded text-sm break-all">{txId}</code>
            <a
              href={`https://arweave.net/${txId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-300 hover:text-green-200 underline text-sm inline-block mt-2"
            >
              View on Arweave Gateway ↗
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
