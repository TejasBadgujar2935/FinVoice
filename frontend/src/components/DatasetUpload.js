import React, { useState, useEffect } from 'react';
import './DatasetUpload.css';

const DatasetUpload = () => {
    const [file, setFile] = useState(null);
    const [ticker, setTicker] = useState('');
    const [uploading, setUploading] = useState(false);
    const [uploadResult, setUploadResult] = useState(null);
    const [datasets, setDatasets] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadDatasets();
    }, []);

    const loadDatasets = async () => {
        setLoading(true);
        try {
            const response = await fetch('http://localhost:8000/list_datasets');
            const data = await response.json();
            setDatasets(data.datasets || []);
        } catch (error) {
            console.error('Error loading datasets:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        if (selectedFile && selectedFile.type === 'text/csv') {
            setFile(selectedFile);
            setUploadResult(null);
        } else {
            alert('Please select a valid CSV file');
            event.target.value = '';
        }
    };

    const handleUpload = async () => {
        if (!file) {
            alert('Please select a CSV file');
            return;
        }

        if (!ticker.trim()) {
            alert('Please enter a stock ticker symbol');
            return;
        }

        setUploading(true);
        setUploadResult(null);

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('ticker', ticker.toUpperCase());

            const response = await fetch('http://localhost:8000/upload_dataset', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (response.ok) {
                setUploadResult({
                    success: true,
                    message: result.message,
                    details: result
                });
                setFile(null);
                setTicker('');
                document.getElementById('file-input').value = '';
                loadDatasets(); // Refresh dataset list
            } else {
                setUploadResult({
                    success: false,
                    message: result.detail || 'Upload failed'
                });
            }
        } catch (error) {
            setUploadResult({
                success: false,
                message: 'Network error: ' + error.message
            });
        } finally {
            setUploading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    };

    return (
        <div className="dataset-upload">
            <div className="upload-section">
                <h3>📊 Upload Stock Dataset</h3>
                <p className="upload-description">
                    Upload a CSV file with stock data. Required columns: <strong>Date</strong>, <strong>Close</strong>
                </p>
                
                <div className="upload-form">
                    <div className="form-group">
                        <label htmlFor="ticker-input">Stock Ticker Symbol:</label>
                        <input
                            id="ticker-input"
                            type="text"
                            value={ticker}
                            onChange={(e) => setTicker(e.target.value.toUpperCase())}
                            placeholder="e.g., AAPL, GOOGL, TSLA"
                            className="ticker-input"
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="file-input">CSV File:</label>
                        <input
                            id="file-input"
                            type="file"
                            accept=".csv"
                            onChange={handleFileChange}
                            className="file-input"
                        />
                    </div>
                    
                    <button
                        onClick={handleUpload}
                        disabled={uploading || !file || !ticker.trim()}
                        className="upload-button"
                    >
                        {uploading ? '⏳ Uploading...' : '📤 Upload Dataset'}
                    </button>
                </div>

                {uploadResult && (
                    <div className={`upload-result ${uploadResult.success ? 'success' : 'error'}`}>
                        <p>{uploadResult.message}</p>
                        {uploadResult.success && uploadResult.details && (
                            <div className="upload-details">
                                <p><strong>Ticker:</strong> {uploadResult.details.ticker}</p>
                                <p><strong>Rows:</strong> {uploadResult.details.rows}</p>
                                <p><strong>Columns:</strong> {uploadResult.details.columns.join(', ')}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="datasets-section">
                <h3>📈 Available Datasets</h3>
                {loading ? (
                    <p>Loading datasets...</p>
                ) : datasets.length === 0 ? (
                    <p className="no-datasets">No datasets uploaded yet. Upload a CSV file to get started!</p>
                ) : (
                    <div className="datasets-grid">
                        {datasets.map((dataset, index) => (
                            <div key={index} className="dataset-card">
                                <div className="dataset-header">
                                    <h4>{dataset.ticker}</h4>
                                    <span className="dataset-rows">{dataset.rows} rows</span>
                                </div>
                                <div className="dataset-info">
                                    <p><strong>Columns:</strong> {dataset.columns.join(', ')}</p>
                                    <p><strong>Date Range:</strong></p>
                                    <p className="date-range">
                                        {formatDate(dataset.date_range?.start)} - {formatDate(dataset.date_range?.end)}
                                    </p>
                                </div>
                                <div className="dataset-status">
                                    <span className="status-badge">✅ Ready for Analysis</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                
                <button
                    onClick={loadDatasets}
                    className="refresh-button"
                    disabled={loading}
                >
                    🔄 Refresh List
                </button>
            </div>
        </div>
    );
};

export default DatasetUpload;
