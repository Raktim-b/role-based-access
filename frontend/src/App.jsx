import Login from "./pages/Login";
import MenuAccess from "./pages/MenuAccess";
import useAuth from "./hooks/useAuth";

const App = () => {
  const { isLoggedIn, login, logout } = useAuth();

  if (isLoggedIn === null) {
    return (
      <div className="admin-login-page">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return isLoggedIn ? (
    <MenuAccess onLogout={logout} />
  ) : (
    <Login onLogin={login} />
  );
};

export default App;
