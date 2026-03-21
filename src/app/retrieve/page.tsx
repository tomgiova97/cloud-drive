"use client";

import React, { useState } from 'react';
import styles from './page.module.css';

interface FileInfo {
  name: string;
  size: string;
  type: string;
  downloadUrl: string;
}

export default function RetrievePage() {
  const [password, setPassword] = useState("");
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  const handleSearch = async () => {
    if (!password) return;
    setStatus('loading');
    setFileInfo(null);

    try {
      const response = await fetch(`/api/retrieve?pw=${password}`);
      if (response.ok) {
        const data = await response.json();
        setFileInfo(data);
        setStatus('idle');
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Retrieve File</h1>
      <div className={styles.searchBox}>
        <input 
          className={styles.input}
          type="text" 
          placeholder="Enter secret password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className={styles.searchButton} onClick={handleSearch}>
          Search
        </button>
      </div>

      {status === 'error' && (
        <p className={styles.errorText}>No file found with that password.</p>
      )}

      {fileInfo && (
        <div className={styles.fileDetails}>
          <h3 className={styles.cardTitle}>File Ready</h3>
          <div className={styles.infoRow}>
            <span className={styles.label}>Name:</span> 
            <span className={styles.value}>{fileInfo.name}</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.label}>Size:</span> 
            <span className={styles.value}>{fileInfo.size}</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.label}>Type:</span> 
            <span className={styles.value}>{fileInfo.type}</span>
          </div>
          <a href={fileInfo.downloadUrl} className={styles.downloadBtn} download>
            Download Now
          </a>
        </div>
      )}
      <a href="/" className={styles.navLink}>← Back to Upload</a>
    </div>
  );
}