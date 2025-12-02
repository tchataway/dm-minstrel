import "./App.css";
import AudioFileNavigator from "./components/AudioFileNavigator";
import AudioPlayer from "./components/AudioPlayer";
import { AudioFileContext } from "./contexts/AudioFileContext";
import useAudioFile from "./hooks/useAudioFile";

function App() {
  const audioFileContext = useAudioFile();

  return (
    <AudioFileContext value={audioFileContext}>
      <AudioFileNavigator />
      <AudioPlayer />
    </AudioFileContext>
  );
}

export default App;
