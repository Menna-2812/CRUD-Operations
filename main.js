// Part 1: Core Modules

import fs from "fs";
import zlib from "zlib";

// ---------- Problem 1 ----------
const readableStream1 = fs.createReadStream("text.txt");

readableStream1.on("data", (chunk) => {
    console.log(chunk);
});

// ---------- Problem 2 ----------
const readableStream2 = fs.createReadStream("text.txt");
const writableStream2 = fs.createWriteStream("output.txt");

readableStream2.pipe(writableStream2);

// ---------- Problem 3 ----------
const readableStream3 = fs.createReadStream("text.txt");
const writableStream3 = fs.createWriteStream("output.txt.gz");
const gzip = zlib.createGzip();

readableStream3
    .pipe(gzip)
    .pipe(writableStream3)
    .on("finish", () => {
        console.log("File compressed!");
    });

//Part2: Simple CRUD Operation
import http from 'http'
const PORT = 3300;
function readUsers() {
    const data = fs.readFileSync("users.json", "utf-8");
    return JSON.parse(data);
}

function writeUsers(users) {
    fs.writeFileSync("users.json", JSON.stringify(users, null, 2));
}
const server = http.createServer((req, res) => {
    const { method, url } = req;
    // 1-CREATE USER 
    if (method === "POST" && url === "/user") {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk.toString();
        });
        req.on("end", () => {
            try {
                const users = readUsers()
                const newUser = JSON.parse(body);
                let emailExists = false;
                for (let i = 0; i < users.length; i++) {
                    if (users[i].email === newUser.email) {
                        emailExists = true;
                        break;
                    }
                }
                if (emailExists) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({ message: "Email already exists." }));
                }
                users.push(newUser);
                writeUsers(users);
                res.writeHead(201, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "User added successfully." }))

            }
            catch (err) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Invalid JSON or server error", error: err.message }));
            }
        })
    }
    // 2-PATCH USER BY ID
    else if (method === "PATCH" && url.startsWith("/user/")) {
        const idPart = url.split("/")[2];
        if (!idPart) {
            res.writeHead(400, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "User ID is required" }));
        }

        const id = Number(idPart);
        let body = "";
        req.on("data", chunk => {
            body += chunk.toString();
        });

        req.on("end", () => {
            try {
                const updates = JSON.parse(body);
                let users = readUsers();
                const user = users.find(user => user.id === id);
                if (!user) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({ message: "User ID not found." }));
                }
                Object.assign(user, updates);
                writeUsers(users);
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "User updated successfully." }));
            }
            catch (err) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Invalid request body" }));
            }
        });
    }
    // 3-DELETE USER BY ID
    else if (method === "DELETE" && url.startsWith("/user/")) {
        const idPart = url.split("/")[2];

        if (!idPart) {
            res.writeHead(400, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "User ID is required" }));
        }
        const userId = Number(idPart);
        let users = readUsers();
        const index = users.findIndex(user => user.id === userId);
        if (index === -1) {
            res.writeHead(404, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "User ID not found." }));
        }
        users.splice(index, 1);
        writeUsers(users);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: `User with id ${userId} deleted` }));
    }
    // 4-GET ALL USERS
    else if (method === "GET" && url === "/user") {
        const users = readUsers();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(users));
    }
    // 5-GET USER BY ID
    else if (method === "GET" && url.startsWith("/user/")) {
        const idPart = url.split("/")[2];

        if (!idPart) {
            res.writeHead(400, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "User ID is required" }));
        }
        const id = Number(idPart);
        const users = readUsers();
        const user = users.find(user => user.id === id);
        if (!user) {
            res.writeHead(404, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "User not found" }));
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(user));
    }
    else {
        response.writeHead(404, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ message: "Route not found." }));
    }
})

server.listen(PORT, () => {
    console.log(`Server is running http://localhost:${PORT}`);
})

//Postman Collection Link
//https://mennaabdelazeam-2633780.postman.co/workspace/Menna-AbdelAzeam's-Workspace~e0a01090-eaa4-4c78-8911-d3d928daf28b/collection/48433478-e528429a-082f-408d-91fe-3cc292d12790?action=share&creator=48433478
