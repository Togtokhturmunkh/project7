
import { useState } from 'react';
import axios from 'axios';

function LoginRegister({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);

  const [loginName, setLoginName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [occupation, setOccupation] = useState('');

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const clearFields = () => {
    setLoginName('');
    setPassword('');
    setConfirmPassword('');
    setFirstName('');
    setLastName('');
    setLocation('');
    setDescription('');
    setOccupation('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (
      !loginName.trim() ||
      !password.trim()
    ) {
      setError('Нэвтрэх нэр болон нууц үгээ оруулна уу');
      return;
    }

    if (isRegister) {
      if (!firstName.trim() || !lastName.trim()) {
        setError('Нэр болон овгоо оруулна уу');
        return;
      }

      if (password !== confirmPassword) {
        setError('Нууц үгнүүд таарахгүй байна');
        return;
      }

      try {
        setLoading(true);

        await axios.post('/user', {
          login_name: loginName.trim(),
          password,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          location: location.trim(),
          description: description.trim(),
          occupation: occupation.trim(),
        });

        setMessage('Бүртгэл амжилттай үүслээ. Та одоо нэвтэрч болно.');
        clearFields();
      } catch (err) {
        setError(
          typeof err.response?.data === 'string'
            ? err.response.data
            : 'Бүртгүүлэхэд алдаа гарлаа'
        );
      } finally {
        setLoading(false);
      }

      return;
    }

    // Нэвтрэх үйлдэл
    try {
      setLoading(true);

      const response = await axios.post('/admin/login', {
        login_name: loginName.trim(),
        password,
      });

      onLogin(response.data);
    } catch (err) {
      setError(
        typeof err.response?.data === 'string'
          ? err.response.data
          : 'Нэвтрэхэд алдаа гарлаа'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>{isRegister ? 'Бүртгүүлэх' : 'Нэвтрэх'}</h2>

      <form onSubmit={handleSubmit}>
        {isRegister && (
          <>
            <input
              type="text"
              placeholder="Нэр"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
            />

            <input
              type="text"
              placeholder="Овог"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
            />

            <input
              type="text"
              placeholder="Байршил"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />

            <input
              type="text"
              placeholder="Тайлбар"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />

            <input
              type="text"
              placeholder="Ажил мэргэжил"
              value={occupation}
              onChange={(event) => setOccupation(event.target.value)}
            />
          </>
        )}

        <input
          type="text"
          placeholder="Нэвтрэх нэр"
          value={loginName}
          onChange={(event) => setLoginName(event.target.value)}
        />

        <input
          type="password"
          placeholder="Нууц үг"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        {isRegister && (
          <input
            type="password"
            placeholder="Нууц үг давтах"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? 'Түр хүлээнэ үү...'
            : isRegister
              ? 'Бүртгүүлэх'
              : 'Нэвтрэх'}
        </button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {message && <p style={{ color: 'green' }}>{message}</p>}

      <button
        type="button"
        onClick={() => {
          setIsRegister(!isRegister);
          setError('');
          setMessage('');
          clearFields();
        }}
      >
        {isRegister ? 'Нэвтрэх хэсэг рүү буцах' : 'Шинэ хэрэглэгч үүсгэх'}
      </button>
    </div>
  );
}

export default LoginRegister;
