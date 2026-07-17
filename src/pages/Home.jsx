import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Home() {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [roomId, setRoomId] = useState("");
    const [rounds, setRounds] = useState(5);
    // CREATE ROOM
    const createRoom = async () => {

        if (!username) {
            return alert("Enter username");
        }

        try {

            const response = await axios.post(
                "https://flashquiz-backend-w5dk.onrender.com/create-room",
                {
                    username,
                    rounds
                }
            );

            const createdRoomId = response.data.room_id;

            navigate(
                `/room/${createdRoomId}/${username}`
            );

        } catch (error) {
            console.log(error);
        }
    };

    // JOIN ROOM
    const joinRoom = async () => {

        if (!username || !roomId) {
            return alert("Enter all fields");
        }

        try {

            await axios.post(
                "http://127.0.0.1:8000/join-room",
                {
                    room_id: roomId,
                    username
                }
            );

            navigate(
                `/room/${roomId}/${username}`
            );

        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                width: "300px",
                margin: "100px auto"
            }}
        >

            <h1>FlashQuiz</h1>

            <input
                placeholder="Username"
                value={username}
                onChange={(e) =>
                    setUsername(e.target.value)
                }
            />
            <input
                type="number"
                placeholder="Rounds"
                value={rounds}
                onChange={(e) =>
                    setRounds(e.target.value)
                }
            />
            <button onClick={createRoom}>
                Create Room
            </button>

            <input
                placeholder="Room ID"
                value={roomId}
                onChange={(e) =>
                    setRoomId(e.target.value)
                }
            />

            <button onClick={joinRoom}>
                Join Room
            </button>

        </div>
    );
}