import Login from "./pages/Login";
import MenuAccess from "./pages/MenuAccess";
import useAuth from "./hooks/useAuth";

const App = () => {
  const { user, isLoggedIn, login, logout } = useAuth();

  if (isLoggedIn === null) {
    return (
      <div className="admin-login-page">
        <div className="spinner-border text-secondary" role="status" />
      </div>
    );
  }

  return isLoggedIn ? (
    <MenuAccess username={user.username} onLogout={logout} />
  ) : (
    <Login onLogin={login} />
  );
};

export default App;
