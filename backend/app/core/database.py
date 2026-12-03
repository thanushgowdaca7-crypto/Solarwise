"""Supabase and local fallback persistence helpers."""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional
from supabase import Client, create_client

from app.core.config import Settings, get_settings
from app.data.placeholder import get_initial_assessments_copy

LOCAL_STORE_PATH = (
    Path("/tmp") / ".local_assessments.json"
    if os.environ.get("VERCEL")
    else Path(__file__).resolve().parents[2] / ".local_assessments.json"
)


class DatabaseManager:
    """Manages Supabase persistence with local JSON fallback when credentials are unset."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._client: Optional[Client] = None
        self._memory_store: Dict[str, Dict[str, Any]] = {}
        self._load_local_store()

    def _load_local_store(self) -> None:
        if LOCAL_STORE_PATH.exists():
            try:
                data = json.loads(LOCAL_STORE_PATH.read_text(encoding="utf-8"))
                if isinstance(data, dict) and data:
                    self._memory_store = data
                    return
            except Exception:
                pass
        self._memory_store = {item["id"]: item for item in get_initial_assessments_copy()}

    def _flush_local_store(self) -> None:
        try:
            LOCAL_STORE_PATH.write_text(
                json.dumps(self._memory_store, indent=2),
                encoding="utf-8",
            )
        except Exception:
            pass

    def get_supabase_client(self) -> Optional[Client]:
        """Return a configured Supabase client, or None if env vars are unset."""
        if not self.settings.is_supabase_configured:
            return None
        if self._client is None:
            api_key = self.settings.supabase_service_role_key or self.settings.supabase_anon_key
            self._client = create_client(self.settings.supabase_url, api_key)
        return self._client

    def status(self) -> dict[str, str | bool]:
        """Return non-sensitive database configuration status."""
        return {
            "supabase_configured": self.settings.is_supabase_configured,
            "postgres_configured": self.settings.is_postgres_configured,
            "data_mode": "supabase" if self.settings.is_supabase_configured else "local_fallback",
        }

    def list_assessments(self) -> List[Dict[str, Any]]:
        """List assessment records from Supabase if configured, else local fallback."""
        client = self.get_supabase_client()
        if client is not None:
            try:
                response = client.table("assessments").select("*").order("updated_at", desc=True).execute()
                if response.data:
                    return response.data
            except Exception:
                pass
        return list(self._memory_store.values())

    def get_assessment(self, assessment_id: str) -> Optional[Dict[str, Any]]:
        """Fetch one assessment record by ID from Supabase or local fallback."""
        client = self.get_supabase_client()
        if client is not None:
            try:
                response = (
                    client.table("assessments")
                    .select("*")
                    .eq("id", assessment_id)
                    .limit(1)
                    .execute()
                )
                if response.data:
                    return response.data[0]
            except Exception:
                pass
        return self._memory_store.get(assessment_id)

    def upsert_assessment(self, record: Dict[str, Any]) -> Literal["supabase", "local_fallback"]:
        """Persist assessment record into Supabase when configured, plus local fallback."""
        self._memory_store[record["id"]] = record
        self._flush_local_store()

        client = self.get_supabase_client()
        if client is not None:
            try:
                db_row = {
                    "id": record["id"],
                    "title": record["title"],
                    "status": record["status"],
                    "property_type": record["rooftop"].get("property_type", "household"),
                    "city": record["location"]["city"],
                    "state": record["location"]["state"],
                    "discom": record["location"]["discom"],
                    "location": record["location"],
                    "rooftop": record["rooftop"],
                    "rooftop_calculation": record.get("rooftop_calculation"),
                    "consumption": record["consumption"],
                    "summary": record["summary"],
                    "updated_at": record["updated_at"],
                }
                client.table("assessments").upsert(db_row, on_conflict="id").execute()
                return "supabase"
            except Exception:
                pass
        return "local_fallback"

    def upsert_rooftop_assessment(
        self,
        assessment_id: str,
        location: Dict[str, Any],
        rooftop: Dict[str, Any],
        calculation: Dict[str, Any],
    ) -> Literal["supabase", "local_fallback"]:
        """Store rooftop inputs and calculated results in Supabase rooftop_assessments table."""
        client = self.get_supabase_client()
        if client is not None:
            try:
                row = {
                    "assessment_id": assessment_id,
                    "latitude": location["latitude"],
                    "longitude": location["longitude"],
                    "terrace_length_m": rooftop["terrace_length_m"],
                    "terrace_width_m": rooftop["terrace_width_m"],
                    "roof_style": rooftop["roof_style"],
                    "total_terrace_area_m2": calculation["total_terrace_area_m2"],
                    "usable_area_m2": calculation["usable_area_m2"],
                    "manual_usable_area_m2": rooftop.get("manual_usable_area_m2"),
                    "panel_wattage_w": rooftop["panel_wattage_w"],
                    "panel_length_m": rooftop["panel_length_m"],
                    "panel_width_m": rooftop["panel_width_m"],
                    "preferred_orientation": rooftop["preferred_orientation"],
                    "recommended_tilt_deg": calculation["tilt_recommendation"]["recommended_tilt_deg"],
                    "max_panels": calculation["max_panels"],
                    "theoretical_capacity_kw": calculation["theoretical_capacity_kw"],
                    "occupied_area_m2": calculation["occupied_panel_area_m2"],
                    "inputs_payload": rooftop,
                    "results_payload": calculation,
                }
                client.table("rooftop_assessments").upsert(row, on_conflict="assessment_id").execute()
                return "supabase"
            except Exception:
                pass
        return "local_fallback"


db_manager = DatabaseManager(get_settings())
