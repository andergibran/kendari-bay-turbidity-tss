"""Aplikasi Streamlit untuk membaca Atlas Kendari tanpa koneksi ke Google Drive."""
from pathlib import Path
import streamlit as st

st.set_page_config(page_title="Atlas Kendari | Teluk Kendari", page_icon="🌊",
                   layout="wide", initial_sidebar_state="collapsed")

# Peta, grafik, tabel dan data citra berada di dalam HTML agar portabel.
atlas = Path(__file__).resolve().with_name("Atlas-Kendari.html")
if not atlas.is_file():
    st.error("Letakkan Atlas-Kendari.html satu folder dengan streamlit_app.py.")
    st.stop()
st.html("<style>.stMainBlockContainer{padding:3.6rem 0 0;max-width:none}</style>")
st.iframe(atlas, height="content", alt="Atlas interaktif kekeruhan Teluk Kendari 2019–2026")
with st.expander("Salinan untuk presentasi tanpa internet"):
    st.write("Unduh, lalu buka file ini di browser. Seluruh citra dan data sudah disertakan.")
    st.download_button("Unduh Atlas Kendari", data=atlas.read_bytes(),
                       file_name=atlas.name, mime="text/html", on_click="ignore")
