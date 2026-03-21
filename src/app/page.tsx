"use client";

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import styles from './page.module.css';
import logo from "@/assets/spray-share-logo.png";

const MAX_SIZE_GB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_GB * 1024 * 1024 * 1024;

export default function UploadPage() {
  const [password, setPassword] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [ttl, setTtl] = useState("1h");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleCopy = async () => {
    if (password) {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const startUpload = async (inputRef: React.RefObject<HTMLInputElement|null>) => {
    setError(null);
    const files = inputRef.current?.files;
    if (!files || files.length === 0) return;

    const totalSize = Array.from(files).reduce((acc, file) => acc + file.size, 0);
    
    if (totalSize > MAX_SIZE_BYTES) {
      setError(`Size limit exceeded. Max ${MAX_SIZE_GB}GB allowed.`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('files', file));
    formData.append('ttl', ttl);

    try {
      const response = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!response.ok) throw new Error("Server rejected upload");
      
      const data = await response.json();
      if (data.password) setPassword(data.password);
    } catch (err) {
      setError("Upload failed. Check server logs.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Image 
          src={logo} // Place your logo in the 'public' folder
          alt="Spray Share Logo" 
          width={150} 
          height={150} 
          className={styles.logo}
          priority
        />
        <h1 className={styles.title}>Spray Share</h1>
      </div>

      {!password ? (
        <div className={styles.uploadCard}>
          <div className={styles.buttonGroup}>
            <button className={styles.choiceBtn} onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
              📄 Select Files
            </button>
            <button className={styles.choiceBtn} onClick={() => folderInputRef.current?.click()} disabled={isUploading}>
              📁 Select Folder
            </button>
          </div>

          <input type="file" multiple ref={fileInputRef} className={styles.hiddenInput} onChange={() => startUpload(fileInputRef)} />
          <input type="file" {...({ webkitdirectory: "", directory: "" } as any)} ref={folderInputRef} className={styles.hiddenInput} onChange={() => startUpload(folderInputRef)} />

          <div className={styles.ttlGroup}>
            <label>Auto-delete after:</label>
            <select value={ttl} onChange={(e) => setTtl(e.target.value)} disabled={isUploading}>
              <option value="1h">1 Hour</option>
              <option value="1d">1 Day</option>
              <option value="1m">1 Month</option>
              <option value="1y">1 Year</option>
            </select>
          </div>

          {error && <p className={styles.errorText}>{error}</p>}
          {isUploading && <div className={styles.loader}>Uploading... (Max {MAX_SIZE_GB}GB)</div>}
        </div>
      ) : (
        <div className={styles.passwordDisplay}>
          <div className={styles.successIcon}>✓</div>
          <h2 className={styles.successTitle}>Upload Complete</h2>
          <p className={styles.warning}>The password below is your only way to retrieve the files.</p>
          
          <div className={styles.passwordWrapper}>
            <div className={styles.passwordBox}>{password}</div>
            <button className={styles.copyBtn} onClick={handleCopy}>
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          
          <button className={styles.secondaryButton} onClick={() => { setPassword(null); setCopied(false); setError(null); }}>
            ← Upload Something Else
          </button>
        </div>
      )}
      <a href="/retrieve" className={styles.navLink}>Retrieve a File →</a>
    </div>
  );
}