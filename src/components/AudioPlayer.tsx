import React, { useRef, useState } from "react";
import { timestampToSeconds } from "../utils/timestamp";
import useAtoBLooping from "../hooks/useAtoBLooping";

const AudioPlayer = () => {
  const [audioFilePath, setAudioFilePath] = useState<string | undefined>(
    undefined
  );
  const audioRef = useRef<HTMLMediaElement>(null);
  const { isPlaying, handlePlayPause, setAPoint, setBPoint, setAudioFileUrl } =
    useAtoBLooping();
  const [seekPoint, setSeekPoint] = useState<number | undefined>(undefined);

  const handleAudioFileInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!e.target.files || e.target.files.length === 0) {
      return;
    }

    const newFile = e.target.files[0];
    const reader = new FileReader();

    reader.onloadend = () => {
      const arrayBuffer = reader.result;

      if (!arrayBuffer) {
        console.error("Failed to read file.");
        return;
      }

      const blob = new Blob([arrayBuffer], { type: newFile.type });
      const fileUrl = URL.createObjectURL(blob);

      // Revoke old URL first.
      if (audioFilePath) {
        URL.revokeObjectURL(audioFilePath);
      }

      setAudioFilePath(fileUrl);
      setAudioFileUrl(fileUrl);
    };

    reader.readAsArrayBuffer(newFile);
  };

  const handleAChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = timestampToSeconds(e.target.value);

    if (!newValue) {
      return;
    }

    setAPoint(newValue);
  };

  const handleBChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = timestampToSeconds(e.target.value);

    if (!newValue) {
      return;
    }

    setBPoint(newValue);
  };

  // TODO: Implement seek, current time tracking,
  // and pause/resume.

  return (
    <>
      <div>
        <input
          type="file"
          name="audioFilePath"
          id="audioFilePath"
          accept="audio/*"
          onChange={handleAudioFileInputChange}
        />
      </div>
      <div>
        <label htmlFor="aPoint">A</label>
        <input
          type="text"
          name="aPoint"
          id="aPoint"
          placeholder="MM:SS"
          onChange={handleAChanged}
        />
        <label htmlFor="bPoint">B</label>
        <input
          type="text"
          name="bPoint"
          id="bPoint"
          placeholder="MM:SS"
          onChange={handleBChanged}
        />
      </div>
      <button onClick={handlePlayPause}>
        {isPlaying ? "Pause" : "Play & Loop"}
      </button>
    </>
  );
};

export default AudioPlayer;
