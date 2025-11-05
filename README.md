# 💬 Office Chat - Local Realtime Chatroom

A private LAN-based chat system that runs fully offline and stores all data locally. Perfect for office environments where you need secure, local communication without external dependencies.

## ✨ Features

### Core Functionality
- ✅ **Name-based Entry**: Simply enter your name to join - no login required
- ✅ **Real-Time Messaging**: Instant message delivery using Socket.IO
- ✅ **Message Timestamps**: Each message shows sender name and timestamp
- ✅ **Local Storage**: All messages saved in `db.json` using LowDB
- ✅ **Clear Chat**: Admin or any user can clear chat history
- ✅ **Persistent History**: Last 50 messages auto-load on page reload

### UI Features
- ✅ **Join Modal**: Beautiful modal to enter name before joining
- ✅ **Chat Window**: Scrollable message area with smooth animations
- ✅ **Message Colors**: Own messages (right, blue) vs others (left, grey)
- ✅ **Dark/Light Mode**: Toggle theme with preference saved in localStorage
- ✅ **Emoji Picker**: Easy emoji selection for messages
- ✅ **Sound Notifications**: Audio alerts for new messages
- ✅ **Toast Notifications**: Visual notifications for important events
- ✅ **Online Users Sidebar**: Real-time list of active users
- ✅ **Typing Indicator**: Shows who's currently typing

### Server Features
- ✅ **Socket.IO Server**: Handles real-time connections and messaging
- ✅ **Message Storage**: Automatic saving to local JSON database
- ✅ **Chat History API**: Serves previous messages on join
- ✅ **User Tracking**: Broadcasts join/leave messages
- ✅ **Admin Commands**: `/clear`, `/kick <name>`, `/announce <message>`
- ✅ **Daily Backups**: Automatic daily backups to `/backups` folder

### Admin Tools
- ✅ **Admin Mode**: Password-protected admin access
- ✅ **Export Chat**: Download history as `.txt` or `.json`
- ✅ **Stats Dashboard**: View statistics at `/api/dashboard`
- ✅ **System Announcements**: Highlighted admin messages

### Network & Deployment
- ✅ **Localhost + LAN**: Runs on localhost:3000 and local IP
- ✅ **Auto IP Display**: Shows LAN IP on server startup
- ✅ **Offline-Only**: No external dependencies
- ✅ **Firewall Friendly**: Uses port 3000 (configurable)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- OpenSSL (usually pre-installed on macOS/Linux)

### Installation

1. **Clone or download this repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Generate SSL certificates for HTTPS (optional but recommended)**
   ```bash
   ./generate-cert.sh
   ```
   This creates self-signed certificates for secure HTTPS connections on your LAN.

4. **Start the development server**
   ```bash
   npm run dev
   ```

   This starts both the backend server (port 3000) and frontend dev server (port 5173).
   - If certificates exist: Uses HTTPS (🔒)
   - If no certificates: Uses HTTP (⚠️)

5. **Access the application**
   - Frontend: http://localhost:5173 (or https://localhost:5173 if HTTPS enabled)
   - Backend API: http://localhost:3000 (or https://localhost:3000 if HTTPS enabled)
   - Network Access: Use the IP address shown in the server console
   - **Note**: With HTTPS, you may see a browser warning about self-signed certificates. Click "Advanced" and "Proceed" to continue.

### Production Build

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start the production server**
   ```bash
   npm start
   ```

   The server will serve both the API and the built frontend from port 3000.

## 📁 Project Structure

```
chatroom/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── contexts/     # React contexts
│   │   ├── hooks/        # Custom hooks
│   │   └── types.ts      # TypeScript types
│   └── index.html
├── server/                # Node.js backend
│   ├── index.ts          # Server entry point
│   ├── chat-server.ts    # Socket.IO chat logic
│   ├── database.ts       # LowDB database wrapper
│   ├── routes.ts         # Express routes
│   ├── admin-manager.ts  # Admin functionality
│   └── backup-manager.ts # Backup system
├── db.json               # Local database (created automatically)
├── backups/              # Daily backups (created automatically)
└── package.json
```

## 🔧 Configuration

### Admin Password
- Default: `admin123`
- Change via environment variable: `ADMIN_PASSWORD=yourpassword`
- Or edit `.admin-password` file (created automatically)

### Server Port
- Default: `3000`
- Change via environment variable: `PORT=3001`

### Socket.IO URL
- Default: `http://localhost:3000`
- Change via environment variable: `VITE_SOCKET_URL=http://your-ip:3000`

## 🎮 Usage

### Joining the Chat
1. Open the application in your browser
2. Enter your name (minimum 2 characters)
3. Optionally check "Join as Admin" and enter admin password
4. Click "Join Chat"

### Sending Messages
- Type your message and press Enter or click Send
- Use the emoji button to add emojis
- Messages are sent instantly to all connected users

### Admin Commands
- `/clear` - Clear all chat messages
- `/kick <name>` - Kick a user from the chat
- `/announce <message>` - Send a highlighted system announcement

### Exporting Chat
- Admins can export chat history via buttons in the sidebar
- Available formats: JSON and TXT

### Stats Dashboard
- Visit `/api/dashboard` to view chat statistics
- Shows total messages, users, uptime, and more

## 🔒 Security

- **Local-Only**: No data leaves your network
- **No External Dependencies**: Works completely offline
- **Password-Protected Admin**: Admin features require password
- **No User Authentication**: Simple name-based system for easy use

## 🛠️ Development

### Scripts
- `npm run dev` - Start development servers (concurrently)
- `npm run server:dev` - Start backend only with hot reload
- `npm run client:dev` - Start frontend only
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

### Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Node.js, Express, Socket.IO, LowDB
- **Real-time**: Socket.IO for bidirectional communication
- **Storage**: LowDB (JSON file-based database)

## 📝 License

MIT License - feel free to use this for your office or team!

## 🤝 Contributing

Feel free to submit issues or pull requests for improvements!

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

**Made with ❤️ for local teams and offices**

