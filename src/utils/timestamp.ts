export const timestampToSeconds = (timestamp: string) => {
  if (!timestamp.match(/^(\d{2}:)?\d{2}(.\d{1,3})?$/)) {
    console.error("Bad timestamp format.");
    return;
  }

  console.log("Good timestamp format. 👍");

  if (!timestamp.includes(":")) {
    // Just seconds.
    return parseFloat(timestamp);
  }

  const [minutes, seconds] = timestamp.split(":");

  // Convert to seconds.
  const minutesInSeconds = parseInt(minutes) * 60;
  console.log(
    "timestampToSeconds returned ",
    minutesInSeconds + parseFloat(seconds)
  );
  return minutesInSeconds + parseFloat(seconds);
};

export const secondsToTimestamp = (timeInSeconds: number) => {
  let minutes = 0;

  while (timeInSeconds > 60) {
    timeInSeconds -= 60;
    minutes++;
  }

  const minutesString = minutes < 10 ? `0${minutes}` : `${minutes}`;
  const fixedSeconds = timeInSeconds.toFixed(3);
  const secondsString =
    timeInSeconds < 10 ? `0${fixedSeconds}` : `${fixedSeconds}`;

  return `${minutesString}:${secondsString}`;
};
