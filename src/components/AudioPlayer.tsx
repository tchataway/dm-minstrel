import React, { useEffect, useRef, useState } from "react";
import { secondsToTimestamp, timestampToSeconds } from "../utils/timestamp";
import useAtoBLooping from "../hooks/useAtoBLooping";
import { useAudioFileContext } from "../contexts/AudioFileContext";

const AudioPlayer = () => {
  const aPointInputRef = useRef<HTMLInputElement | null>(null);
  const bPointInputRef = useRef<HTMLInputElement | null>(null);
  const [audioFilename, setAudioFilename] = useState<string | undefined>();
  /* const [audioFilePath, setAudioFilePath] = useState<string | undefined>(
    undefined
  ); */
  const {
    isPlaying,
    currentAudioDuration,
    handlePlayPause,
    updateAPoint,
    updateBPoint,
    setAudioFileUrl,
  } = useAtoBLooping();
  const { audioFilePath } = useAudioFileContext();
  const [seekPoint, setSeekPoint] = useState<number | undefined>(undefined);

  interface TimestampsForFile {
    aPoint?: number;
    bPoint?: number;
  }

  useEffect(() => {
    if (!audioFilePath) {
      return;
    }

    const loadAudioFileFromOpfs = async () => {
      const audioFile = await navigator.storage
        .getDirectory()
        .then((rootDirectory) => rootDirectory.getFileHandle(audioFilePath))
        .then((fileHandle) => fileHandle.getFile());

      const fileUrl = URL.createObjectURL(audioFile);

      // Revoke old URL first.
      if (audioFilePath) {
        URL.revokeObjectURL(audioFilePath);
      }

      setAudioFileUrl(fileUrl);
      loadABPointsFromLocalStorage(audioFile.name);
      setAudioFilename(audioFile.name);
    };

    loadAudioFileFromOpfs();
  }, [audioFilePath]);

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

  const handleAudioFileInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!e.target.files || e.target.files.length === 0) {
      return;
    }

    const newFile = e.target.files[0];
    const reader = new FileReader();

    reader.onloadend = async () => {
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

      // Copy file to OPFS.
      await navigator.storage
        .getDirectory()
        .then((rootDirectoryHandle) =>
          rootDirectoryHandle.getFileHandle(newFile.name, { create: true })
        )
        .then((fileHandle) => fileHandle.createWritable())
        .then((writable) => writable.write(blob).then(() => writable.close()))
        .catch((error) =>
          console.error("Failed to write audio file to OPFS ", error)
        );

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
