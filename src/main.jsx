import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  Container,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
  createTheme,
  useMediaQuery
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CloseIcon from "@mui/icons-material/Close";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SearchIcon from "@mui/icons-material/Search";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import {
  PLACEHOLDER_IMAGE,
  cardIdFromHash,
  filterCards,
  loadCards,
  uniqueCategories
} from "./cardData.js";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#496d64",
      dark: "#2f4f48"
    },
    secondary: {
      main: "#a26a3f"
    },
    background: {
      default: "#fbf8f0",
      paper: "#fffdf8"
    }
  },
  shape: {
    borderRadius: 8
  },
  typography: {
    fontFamily:
      'Roboto, -apple-system, BlinkMacSystemFont, "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif',
    h1: {
      fontFamily: 'Georgia, "Times New Roman", serif'
    },
    h2: {
      fontFamily: 'Georgia, "Times New Roman", serif'
    },
    h3: {
      fontFamily: 'Georgia, "Times New Roman", serif'
    }
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8
        }
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 8
        }
      }
    }
  }
});

function CardImage({ card, sx }) {
  const [src, setSrc] = useState(card.image || PLACEHOLDER_IMAGE);

  useEffect(() => {
    setSrc(card.image || PLACEHOLDER_IMAGE);
  }, [card.image]);

  return (
    <CardMedia
      component="img"
      image={src}
      alt={card.name}
      onError={() => setSrc(PLACEHOLDER_IMAGE)}
      sx={{
        aspectRatio: "72 / 104",
        bgcolor: "rgba(73, 109, 100, 0.12)",
        objectFit: "cover",
        ...sx
      }}
    />
  );
}

function CardTile({ card, onSelect }) {
  return (
    <Card variant="outlined" sx={{ height: "100%", overflow: "hidden" }}>
      <CardActionArea onClick={() => onSelect(card)} sx={{ height: "100%" }}>
        <CardImage card={card} />
        <CardContent sx={{ display: "grid", gap: 1, p: { xs: 1.25, sm: 1.75 } }}>
          <Typography variant="subtitle1" component="h3" fontWeight={700} noWrap>
            {card.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {card.angel}
          </Typography>
          <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
            {card.keywordList.slice(0, 3).map((keyword) => (
              <Chip key={keyword} label={keyword} size="small" color="secondary" variant="outlined" />
            ))}
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

function DetailDialog({ card, open, onClose, onDraw, onCopy }) {
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Dialog open={open} onClose={onClose} fullScreen={fullScreen} maxWidth="md" fullWidth>
      {card ? (
        <>
          <DialogTitle sx={{ pr: 7 }}>
            <Typography variant="overline" color="secondary" fontWeight={700}>
              {card.angel} · {card.category}
            </Typography>
            <Typography variant="h4" component="div" sx={{ mt: 0.5, fontFamily: 'Georgia, "Times New Roman", serif' }}>
              {card.name}
            </Typography>
            {card.subtitle ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {card.subtitle}
              </Typography>
            ) : null}
            <IconButton aria-label="關閉詳情" onClick={onClose} sx={{ position: "absolute", right: 12, top: 12 }}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "minmax(260px, 340px) minmax(0, 1fr)" },
                gap: { xs: 2, md: 3 },
                alignItems: "start"
              }}
            >
              <CardImage card={card} sx={{ borderRadius: 1, maxHeight: { xs: 520, md: 480 } }} />
              <Stack spacing={2.25}>
                <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
                  {card.keywordList.map((keyword) => (
                    <Chip key={keyword} label={keyword} color="secondary" variant="outlined" size="small" />
                  ))}
                </Stack>
                <Box>
                  <Typography variant="subtitle2" color="primary" fontWeight={700} gutterBottom>
                    主要訊息
                  </Typography>
                  <Typography>{card.message}</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="primary" fontWeight={700} gutterBottom>
                    詳細解釋
                  </Typography>
                  <Typography sx={{ whiteSpace: "pre-line" }}>{card.detail}</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="primary" fontWeight={700} gutterBottom>
                    今日指引
                  </Typography>
                  <Typography>{card.guidance}</Typography>
                </Box>
                <Alert severity="success" icon={<AutoAwesomeIcon />} sx={{ alignItems: "center" }}>
                  {card.affirmation}
                </Alert>
              </Stack>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2, flexWrap: "wrap", gap: 1 }}>
            <Button startIcon={<ContentCopyIcon />} onClick={onCopy} variant="outlined">
              複製此牌連結
            </Button>
            <Button startIcon={<ShuffleIcon />} onClick={onDraw} variant="contained">
              再抽一張
            </Button>
          </DialogActions>
        </>
      ) : null}
    </Dialog>
  );
}

function App() {
  const [cards, setCards] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedCard, setSelectedCard] = useState(null);
  const [sourceStatus, setSourceStatus] = useState("資料載入中");
  const [warning, setWarning] = useState("");

  const categories = useMemo(() => uniqueCategories(cards), [cards]);
  const filteredCards = useMemo(() => filterCards(cards, query, category), [cards, query, category]);

  useEffect(() => {
    let mounted = true;

    loadCards().then((result) => {
      if (!mounted) {
        return;
      }

      setCards(result.cards);
      setSourceStatus(`${result.source} · ${result.cards.length} 張`);
      setWarning(result.warning);

      const initialCardId = cardIdFromHash(window.location.hash);
      if (initialCardId) {
        const match = result.cards.find((card) => card.id === initialCardId);
        if (match) {
          setSelectedCard(match);
          window.history.replaceState(null, "", `#card=${encodeURIComponent(match.id)}`);
        }
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  function selectCard(card) {
    setSelectedCard(card);
    window.history.replaceState(null, "", `#card=${encodeURIComponent(card.id)}`);
  }

  function closeDialog() {
    setSelectedCard(null);
    window.history.replaceState(null, "", window.location.pathname);
  }

  function drawCard() {
    if (cards.length === 0) {
      return;
    }

    selectCard(cards[Math.floor(Math.random() * cards.length)]);
  }

  async function copyCurrentLink() {
    if (!selectedCard) {
      return;
    }

    const url = `${window.location.origin}${window.location.pathname}#card=${encodeURIComponent(selectedCard.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setSourceStatus("連結已複製");
    } catch {
      setSourceStatus("請手動複製網址列連結");
    }
  }

  function clearFilters() {
    setQuery("");
    setCategory("all");
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
        <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Toolbar
            sx={{
              width: "min(1180px, calc(100% - 24px))",
              mx: "auto",
              px: "0 !important",
              py: { xs: 1.25, sm: 1 },
              gap: 2,
              alignItems: { xs: "flex-start", sm: "center" },
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between"
            }}
          >
            <Box>
              <Typography variant="h5" component="h1" sx={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700 }}>
                天使牌卡庫
              </Typography>
              <Typography variant="body2" color="text.secondary">
                搜尋牌義、查看詳情，或抽一張當下的指引。
              </Typography>
            </Box>
            <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
              <Chip label={sourceStatus} variant="outlined" size="small" />
              <Tooltip title="清除搜尋與分類">
                <Button startIcon={<RestartAltIcon />} onClick={clearFilters} variant="outlined" size="small">
                  清除
                </Button>
              </Tooltip>
              <Button startIcon={<ShuffleIcon />} onClick={drawCard} variant="contained" size="small">
                洗牌／抽牌
              </Button>
            </Stack>
          </Toolbar>
        </AppBar>

        <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3, md: 4 } }}>
          {warning ? (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {warning}
            </Alert>
          ) : null}

          <Box
            component="section"
            aria-label="卡牌查找工具"
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "minmax(260px, 1fr) minmax(180px, 240px) auto" },
              gap: 1.5,
              alignItems: "center",
              mb: 3
            }}
          >
            <TextField
              label="搜尋"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="牌名、天使、關鍵字、訊息"
              fullWidth
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }
              }}
            />
            <FormControl fullWidth>
              <InputLabel id="category-label">分類</InputLabel>
              <Select
                labelId="category-label"
                value={category}
                label="分類"
                onChange={(event) => setCategory(event.target.value)}
              >
                <MenuItem value="all">全部分類</MenuItem>
                {categories.map((item) => (
                  <MenuItem key={item} value={item}>
                    {item}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              startIcon={<ContentCopyIcon />}
              onClick={copyCurrentLink}
              disabled={!selectedCard}
              variant="outlined"
              sx={{ minHeight: 56 }}
            >
              複製連結
            </Button>
          </Box>

          <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
            <Typography variant="h6" component="h2" fontWeight={700}>
              全部卡牌
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {filteredCards.length} 張
            </Typography>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                sm: "repeat(3, minmax(0, 1fr))",
                md: "repeat(4, minmax(0, 1fr))",
                lg: "repeat(5, minmax(0, 1fr))"
              },
              gap: { xs: 1.25, sm: 2 }
            }}
          >
            {filteredCards.map((card) => (
              <CardTile key={card.id} card={card} onSelect={selectCard} />
            ))}
          </Box>

          {filteredCards.length === 0 ? (
            <Alert severity="info" sx={{ mt: 2 }}>
              找不到符合條件的卡牌。
            </Alert>
          ) : null}
        </Container>

        <DetailDialog
          card={selectedCard}
          open={Boolean(selectedCard)}
          onClose={closeDialog}
          onDraw={drawCard}
          onCopy={copyCurrentLink}
        />
      </Box>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")).render(<App />);
