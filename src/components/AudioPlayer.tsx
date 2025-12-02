import React, { useRef, useState } from "react";
import { secondsToTimestamp, timestampToSeconds } from "../utils/timestamp";
import useAtoBLooping from "../hooks/useAtoBLooping";

const AudioPlayer = () => {
  const aPointInputRef = useRef<HTMLInputElement | null>(null);
  const bPointInputRef = useRef<HTMLInputElement | null>(null);
  const [audioFilename, setAudioFilename] = useState<string | undefined>();
  const [audioFilePath, setAudioFilePath] = useState<string | undefined>(
    undefined
  );
  const {
    isPlaying,
    currentAudioDuration,
    handlePlayPause,
    updateAPoint,
    updateBPoint,
    setAudioFileUrl,
  } = useAtoBLooping();
  const [seekPoint, setSeekPoint] = useState<number | undefined>(undefined);

  interface TimestampsForFile {
    aPoint?: number;
    bPoint?: number;
  }

  const loadABPointsFromLocalStorage = (filename: string) => {
    // TODO: Write localstorage wrapper class.
    const timestampCacheText = localStorage.getItem(
      "dmMinstrel_timestampCache"
    );

    if (!timestampCacheText) {
      return;
    }

    const timestampCache = JSON.parse(timestampCacheText);

    const timestampsForFile: TimestampsForFile | undefined =
      timestampCache[filename];

    if (!timestampsForFile) {
      return;
    }

    console.log("timestampsForFile", timestampsForFile);

    // Update looping and localStorage.
    updateAPoint(
      timestampsForFile.aPoint === undefined ? 0 : timestampsForFile.aPoint,
      filename
    );
    console.log("timestampsForFile.bPoint", timestampsForFile.bPoint);
    updateBPoint(
      timestampsForFile.bPoint === undefined
        ? currentAudioDuration
        : timestampsForFile.bPoint,
      filename
    );

    if (!aPointInputRef.current || !bPointInputRef.current) {
      return;
    }

    // Update UI.
    if (timestampsForFile.aPoint !== undefined) {
      aPointInputRef.current.value = secondsToTimestamp(
        timestampsForFile.aPoint
      );
    }

    if (timestampsForFile.bPoint !== undefined) {
      bPointInputRef.current.value = secondsToTimestamp(
        timestampsForFile.bPoint
      );
    }
  };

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
    loadABPointsFromLocalStorage(newFile.name);
    setAudioFilename(newFile.name);
  };

  const handleAChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = timestampToSeconds(e.target.value);

    if (newValue === undefined) {
      return;
    }

    if (!audioFilename) {
      console.error("Cannot update A point without file loaded.");
      return;
    }

    console.log("Updating A point, filename:", audioFilename);
    updateAPoint(newValue, audioFilename);
  };

  const handleBChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = timestampToSeconds(e.target.value);

    if (newValue === undefined) {
      return;
    }

    if (!audioFilename) {
      console.error("Cannot update B point without file loaded.");
      return;
    }

    console.log("Updating B point, filename:", audioFilename);
    updateBPoint(newValue, audioFilename);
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
          ref={aPointInputRef}
          type="text"
          name="aPoint"
          id="aPoint"
          placeholder="MM:SS"
          onChange={handleAChanged}
        />
        <label htmlFor="bPoint">B</label>
        <input
          ref={bPointInputRef}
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
