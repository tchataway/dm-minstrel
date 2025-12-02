import { useState } from "react";

const useAudioFile = () => {
  const [audioFilePath, setAudioFilePath] = useState<string | undefined>(
    undefined
  );

  return {
    audioFilePath,
    setAudioFilePath,
  };
};

export default useAudioFile;
