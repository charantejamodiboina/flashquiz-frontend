import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

export default function Room() {

  const { roomId, username } = useParams();

  const [socket, setSocket] = useState(null);

  const [players, setPlayers] = useState([]);

  const [host, setHost] = useState("");

  const [gameStarted, setGameStarted] = useState(false);

  const [question, setQuestion] = useState(null);

  const [options, setOptions] = useState({});

  const [selectedAnswer, setSelectedAnswer] = useState("");

  const [timer, setTimer] = useState(0);

  const [correctAnswer, setCorrectAnswer] = useState("");

  const [gameOver, setGameOver] = useState(false);

  const [winner, setWinner] = useState(null);

  const [submitted, setSubmitted] = useState(false);

  const [myResult, setMyResult] = useState(null);

  // TIMER
  // useEffect(() => {

  //   if (timer <= 0) return;

  //   const interval = setInterval(() => {

  //     setTimer((prev) => prev - 1);

  //   }, 1000);

  //   return () => clearInterval(interval);

  // }, [timer]);

  // SOCKET
  useEffect(() => {

    const ws = new WebSocket(
      `ws://127.0.0.1:8000/ws/${roomId}/${username}`
    );

    ws.onopen = () => {
      console.log("CONNECTED");
    };

    ws.onmessage = (event) => {

      const data = JSON.parse(event.data);

      console.log(data);

      // PLAYERS
      if (data.type === "room_players") {

        setPlayers(data.players);

        setHost(data.host);
      }

      // GAME START
      if (data.type === "game_started") {

        setGameStarted(true);
      }
      if (data.type === "timer") {

        setTimer(data.time);
      }
      // QUESTION
      if (data.type === "question") {

        setQuestion(data.question);

        setOptions(data.options);

        setTimer(data.timer);

        setSelectedAnswer("");

        setCorrectAnswer("");
        setSubmitted(false);
      }

      // ANSWER RESULT
      if (data.type === "answer_result") {

        setCorrectAnswer(
          data.correct_answer
        );

        const currentPlayerResult =
          data.results.find(
            (player) =>
              player.username === username
          );

        setMyResult(
          currentPlayerResult
        );
      }

      // LEADERBOARD
      if (data.type === "leaderboard") {

        setPlayers(data.players);
      }

      // GAME OVER
      if (data.type === "game_over") {

        setGameOver(true);

        setPlayers(data.players);
      }
    };

    ws.onclose = () => {
      console.log("DISCONNECTED");
    };

    setSocket(ws);

    return () => ws.close();

  }, []);

  // START GAME
  const startGame = () => {

    socket.send(
      JSON.stringify({
        type: "start_game"
      })
    );
  };

  // SUBMIT ANSWER
  const submitAnswer = () => {

    if (!selectedAnswer) return;

    socket.send(
      JSON.stringify({
        type: "submit_answer",
        answer: selectedAnswer,
        remaining_time: timer
      })
    );
    setSubmitted(true);
  };

  return (
    <div
      style={{
        padding: 20,
        display: "flex",
        gap: 30
      }}
    >

      {/* LEFT SIDE */}
      <div style={{ flex: 1 }}>

        <h1>
          Room: {roomId}
        </h1>

        {/* LOBBY */}
        {
          !gameStarted && (
            <>
              <h2>Players</h2>

              {
                players.map((player, index) => (
                  <div key={index}>
                    {player.username}
                  </div>
                ))
              }

              {
                username === host && (
                  <button
                    onClick={startGame}
                    style={{
                      marginTop: 20
                    }}
                  >
                    Start Game
                  </button>
                )
              }
            </>
          )
        }

        {/* GAME UI */}
        {
          gameStarted &&
          !gameOver && (
            <>

              <h2>
                Time Left: {timer}
              </h2>

              <h1>
                {question}
              </h1>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10
                }}
              >

                {
                  Object.entries(options).map(
                    ([key, value]) => (

                      <button
                        key={key}
                        onClick={() =>
                          setSelectedAnswer(key)
                        }
                        style={{
                          padding: 10,
                          background:
                            selectedAnswer === key
                              ? "lightblue"
                              : "white"
                        }}
                      >
                        {key}: {value}
                      </button>
                    )
                  )
                }

              </div>

              <button
                onClick={submitAnswer}
                disabled={submitted || timer === 0}
                style={{
                  marginTop: 20
                }}
              >
                Submit Answer
              </button>

              {/* ANSWER REVEAL */}
              {
                correctAnswer && (
                  <h2
                    style={{
                      marginTop: 20
                    }}
                  >
                    Correct Answer:
                    {" "}
                    {correctAnswer}
                  </h2>
                )
              }
              {
                myResult && (

                  <div
                    style={{
                      marginTop: 20
                    }}
                  >

                    {
                      myResult.status === "passed"
                        ? (
                          <h3>
                            You Passed
                          </h3>
                        )
                        : (
                          <>
                            <h3>
                              Your Answer:
                              {" "}
                              {myResult.answer}
                            </h3>

                            <h3>
                              Result:
                              {" "}
                              {myResult.status}
                            </h3>
                          </>
                        )
                    }

                  </div>
                )
              }
            </>
          )
        }

        {/* GAME OVER */}
        {
          gameOver && (
            <>
              <h1>Game Over</h1>

              <h2>Final Scores</h2>

              {
                players.map((player, index) => (
                  <div key={index}>
                    {player.username}
                    {" "}
                    -
                    {" "}
                    {player.score}
                  </div>
                ))
              }
              {
                winner && (
                  <h2>
                    Winner:
                    {" "}
                    {winner.username}
                    {" "}
                    ({winner.score} points)
                  </h2>
                )
              }
            </>
          )
        }

      </div>

      {/* RIGHT SIDE LEADERBOARD */}
      <div
        style={{
          width: 250,
          borderLeft: "1px solid gray",
          paddingLeft: 20
        }}
      >

        <h2>Leaderboard</h2>

        {
          players.map((player, index) => (
            <div
              key={index}
              style={{
                marginBottom: 10
              }}
            >
              {player.username}
              {" "}
              -
              {" "}
              {player.score}
            </div>
          ))
        }

      </div>

    </div>
  );
}