import React, { useContext } from "react";

interface AudioFileContext {
  audioFilePath?: string;
  setAudioFilePath: (value: string) => void;
}

export const AudioFileContext = React.createContext<AudioFileContext | null>(
  null
);

export const useAudioFileContext = () => {
  const audioFileContext = useContext(AudioFileContext);

  if (!audioFileContext) {
    throw new Error(
      "Must call useAudioFileContext from within a AudioFileContext"
    );
  }

  return audioFileContext;
};
