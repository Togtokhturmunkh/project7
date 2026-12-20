
import { useParams, Link } from 'react-router';
import { useState, useEffect, useRef } from 'react';

import {
  Typography,
  Box,
  Card,
  CardMedia,
  CardContent,
  Divider,
  TextField,
  Button,
} from '@mui/material';

import axios from 'axios';
import './UserPhotos.css';

function UserPhotos() {
  const { userId } = useParams();

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Сэтгэгдэл бичих талбаруудын утгыг хадгална.
  const [commentTexts, setCommentTexts] = useState({});

  // Сэтгэгдэл илгээхэд гарсан алдааг хадгална.
  const [commentErrors, setCommentErrors] = useState({});

  // Аль зурагт сэтгэгдэл илгээж байгааг хадгална.
  const [submittingPhotoId, setSubmittingPhotoId] = useState(null);

  const fileInput = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Зургуудыг серверээс авах функц.
  const fetchPhotos = async () => {
    const response = await axios.get(`/photosOfUser/${userId}`);
    setPhotos(response.data);
  };

  useEffect(() => {
    let active = true;

    axios.get(`/photosOfUser/${userId}`)
      .then((response) => {
        if (active) {
          setPhotos(response.data);
          setLoading(false);
        }
      })
      .catch((error) => {
        if (active) {
          setError(
            error.response?.data || 'Зургуудыг авахад алдаа гарлаа.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  // Сэтгэгдэл бичих үед ажиллана.
  const handleCommentChange = (photoId, value) => {
    setCommentTexts((previous) => ({
      ...previous,
      [photoId]: value,
    }));
  };

  // Сэтгэгдэл илгээх үед ажиллана.
  const handleAddComment = async (event, photoId) => {
    event.preventDefault();

    const commentText = commentTexts[photoId]?.trim();

    if (!commentText) {
      setCommentErrors((previous) => ({
        ...previous,
        [photoId]: 'Сэтгэгдлээ бичнэ үү.',
      }));
      return;
    }

    try {
      setSubmittingPhotoId(photoId);

      setCommentErrors((previous) => ({
        ...previous,
        [photoId]: '',
      }));

      // Сэтгэгдлийг сервер рүү илгээнэ.
      await axios.post(`/commentsOfPhoto/${photoId}`, {
        comment: commentText,
      });

      // Сэтгэгдэл амжилттай нэмэгдсэний дараа талбарыг цэвэрлэнэ.
      setCommentTexts((previous) => ({
        ...previous,
        [photoId]: '',
      }));

      // Шинэ сэтгэгдлийг серверээс дахин авч дэлгэцээ шинэчилнэ.
      await fetchPhotos();

    } catch (err) {
      setCommentErrors((previous) => ({
        ...previous,
        [photoId]:
          typeof err.response?.data === 'string'
            ? err.response.data
            : 'Сэтгэгдэл нэмэхэд алдаа гарлаа.',
      }));
    } finally {
      setSubmittingPhotoId(null);
    }
  };

  const handleUploadPhoto = async (event) => {
  event.preventDefault();

  const file = fileInput.current.files[0];

  if (!file) {
    setUploadError('Зураг сонгоно уу.');
    return;
  }

  const formData = new FormData();

  formData.append('uploadedphoto', file);

  try {
    setUploading(true);
    setUploadError('');

    await axios.post('/photos/new', formData);

    // Зураг амжилттай нэмэгдсэний дараа дахин ачаална.
    await fetchPhotos();

    // Сонгосон файлыг цэвэрлэнэ.
    fileInput.current.value = '';

  } catch (err) {
    setUploadError(
      typeof err.response?.data === 'string'
        ? err.response.data
        : 'Зураг оруулахад алдаа гарлаа.'
    );
  } finally {
    setUploading(false);
  }
};

  const formatDate = (date) => {
    if (!date) {
      return '';
    }

    return date;
  };

  if (loading) {
    return (
      <Typography variant="h6" sx={{ p: 3 }}>
        Зургуудыг ачаалж байна...
      </Typography>
    );
  }

  if (error) {
    return (
      <Typography color="error" sx={{ p: 3 }}>
        {error}
      </Typography>
    );
  }

  if (photos.length === 0) {
    return (
      <Typography variant="h6" sx={{ p: 3 }}>
        Энэ хэрэглэгчийн зураг олдсонгүй.
      </Typography>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Хэрэглэгчийн зургууд
      </Typography>


    <Box
      component="form"
      onSubmit={handleUploadPhoto}
      sx={{ mb: 3 }}
    >
    <Typography variant="h6" sx={{ mb: 1 }}>
      Шинэ зураг оруулах
    </Typography>

      <input
        type="file"
        accept="image/*"
        ref={fileInput}
      />

    <Button
    type="submit"
    variant="contained"
    sx={{ ml: 2 }}
    disabled={uploading}
    >
      {uploading ? 'Оруулж байна...' : 'Зураг оруулах'}
    </Button>

      {uploadError && (
      <Typography color="error" sx={{ mt: 1 }}>
      {uploadError}
      </Typography>
      )}
    </Box>


      {photos.map((photo) => (
        <Card key={photo._id} sx={{ mb: 4, maxWidth: 700 }}>
          <CardMedia
            component="img"
            image={`/images/${photo.file_name}`}
            alt={photo.file_name}
            sx={{
              maxHeight: 450,
              objectFit: 'contain',
              backgroundColor: '#eeeeee',
            }}
          />

          <CardContent>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              Оруулсан огноо: {formatDate(photo.date_time)}
            </Typography>

            <Divider sx={{ mb: 2 }} />

            {/* Сэтгэгдлүүд */}
            <Typography variant="h6" sx={{ mb: 2 }}>
              Сэтгэгдлүүд ({photo.comments?.length || 0})
            </Typography>

            {photo.comments && photo.comments.length > 0 ? (
              photo.comments.map((comment) => (
                <Box key={comment._id} sx={{ mb: 2 }}>
                  <Typography variant="subtitle2">
                    {comment.user ? (
                    <Link
                      to={`/users/${comment.user._id}`}
                      style={{
                        textDecoration: 'none',
                        color: '#1976d2',
                      }}
                    >
                      {comment.user.first_name}{' '}
                      {comment.user.last_name}
                    </Link>
                    ) : (
                      'Мэдээлэлгүй хэрэглэгч'
                    )}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    {formatDate(comment.date_time)}
                  </Typography>

                  <Typography variant="body1" sx={{ mt: 0.5 }}>
                    {comment.comment}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                Одоогоор сэтгэгдэл байхгүй байна.
              </Typography>
            )}

            <Divider sx={{ my: 2 }} />

            {/* Сэтгэгдэл бичих хэсэг */}
            <Box
              component="form"
              onSubmit={(event) =>
                handleAddComment(event, photo._id)
              }
            >
              <TextField
                fullWidth
                size="small"
                label="Сэтгэгдэл бичих"
                value={commentTexts[photo._id] || ''}
                onChange={(event) =>
                  handleCommentChange(photo._id, event.target.value)
                }
                multiline
                minRows={2}
                error={Boolean(commentErrors[photo._id])}
                helperText={commentErrors[photo._id] || ''}
              />

              <Button
                type="submit"
                variant="contained"
                sx={{ mt: 1 }}
                disabled={submittingPhotoId === photo._id}
              >
                {submittingPhotoId === photo._id
                  ? 'Илгээж байна...'
                  : 'Сэтгэгдэл илгээх'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

export default UserPhotos;
