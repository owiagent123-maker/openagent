"""Configuration management for OpenAgent."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

import yaml


@dataclass
class AgentConfig:
    """Configuration for a single agent."""

    name: str
    model: str = "gpt-4o"
    system_prompt: str = "You are a helpful AI assistant."
    temperature: float = 0.7
    max_tokens: int = 4096
    tools: list[str] = field(default_factory=list)
    max_iterations: int = 10
    memory_enabled: bool = True


@dataclass
class OpenAgentConfig:
    """Top-level platform configuration."""

    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    database_path: str = "openagent.db"
    log_level: str = "INFO"
    host: str = "0.0.0.0"
    port: int = 8000
    agents: list[AgentConfig] = field(default_factory=list)

    @classmethod
    def from_env(cls) -> OpenAgentConfig:
        """Load configuration from environment variables."""
        return cls(
            openai_api_key=os.getenv("OPENAI_API_KEY", ""),
            openai_base_url=os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1"),
            database_path=os.getenv("OPENAGENT_DB", "openagent.db"),
            log_level=os.getenv("OPENAGENT_LOG_LEVEL", "INFO"),
            host=os.getenv("OPENAGENT_HOST", "0.0.0.0"),
            port=int(os.getenv("OPENAGENT_PORT", "8000")),
        )

    @classmethod
    def from_yaml(cls, path: str | Path) -> OpenAgentConfig:
        """Load configuration from a YAML file."""
        with open(path) as f:
            data = yaml.safe_load(f) or {}

        agents = []
        for agent_data in data.pop("agents", []):
            agents.append(AgentConfig(**agent_data))

        cfg = cls(**{k: v for k, v in data.items() if k != "agents"})
        cfg.agents = agents
        return cfg

    def to_dict(self) -> dict:
        """Serialize to dictionary."""
        from dataclasses import asdict
        return asdict(self)
