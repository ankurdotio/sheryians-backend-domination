import http from "node:http"


const server = http.createServer((req, res) => {


    req.query = new URL(req.url, `http://${req.headers.host}`).searchParams
        .toString()
        .split("&")
        .reduce((acc, pair) => {
            const [ key, value ] = pair.split("=")
            acc[ key ] = value
            return acc
        }, {})


    req.path = new URL(req.url, `http://${req.headers.host}`).pathname

    console.log(req.method, req.url, req.path, req.query)

    
    if (req.method === "GET" && req.path === "/") {
        res.statusCode = 200
        res.setHeader("Content-Type", "application/json")
        res.end(JSON.stringify({ message: "Hello, World!" }))
        return
    }

    if (req.method === "GET" && req.path === "/api/notes") {
        res.statusCode = 200
        res.setHeader("Content-Type", "application/json")
        res.end(JSON.stringify({ notes: [] }))
        return
    }
})


server.listen(3000, () => {
    console.log("Server running at http://localhost:3000/")
})