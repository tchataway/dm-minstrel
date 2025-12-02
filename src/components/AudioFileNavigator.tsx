import { useEffect, useState } from "react";
import type { FileData } from "./AudioFileItem";
import AudioFileItem from "./AudioFileItem";

const AudioFileNavigator = () => {
  const [audioFiles, setAudioFiles] = useState<FileData[]>([]);

  useEffect(() => {
    const loadFilesFromOpfs = async () => {
      const opfsFiles: FileData[] = [];
      navigator.storage.getDirectory().then(async (rootDirectory) => {
        for await (const file of (rootDirectory as any).values()) {
          opfsFiles.push({
            filename: (file as FileSystemFileHandle).name,
          });
        }

        setAudioFiles(opfsFiles);
      });
    };

    loadFilesFromOpfs();
  }, []);

  return (
    <div className="audioFileNavigator">
      {audioFiles.map((audioFile, index) => (
        <AudioFileItem key={index} fileData={audioFile} />
      ))}
    </div>
  );
};

export default AudioFileNavigator;
