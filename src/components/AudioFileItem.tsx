import { useAudioFileContext } from "../contexts/AudioFileContext";

export interface FileData {
  filename: string;
}

interface AudioFileItemProps {
  fileData: FileData;
}

const AudioFileItem = ({ fileData }: AudioFileItemProps) => {
  const { setAudioFilePath } = useAudioFileContext();
  const { filename } = fileData;

  const handleClick = () => {
    setAudioFilePath(filename);
  };

  return (
    <a onClick={handleClick} className="audioFileItem">
      {fileData.filename}
    </a>
  );
};

export default AudioFileItem;
