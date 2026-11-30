"""Provider selection must keep hosted credentials away from the local server."""
from backend.services import llm
import pytest
from langchain_core.messages import AIMessage
from backend.services import shopping_agent


def test_local_model_needs_no_hosted_key(monkeypatch):
    monkeypatch.setattr(llm.settings, 'llm_provider', 'ollama')
    monkeypatch.setattr(llm.settings, 'openai_api_key', '')
    monkeypatch.setattr(llm.settings, 'openrouter_api_key', '')
    assert llm.configured()
    model = llm.chat_model(timeout=45, max_tokens=128)
    assert model.model_name == llm.settings.ollama_model
    assert model.openai_api_base == llm.settings.ollama_base_url
    assert model.openai_api_key.get_secret_value() == 'ollama'
    assert model.max_tokens == 128


def test_openrouter_uses_only_its_own_key(monkeypatch):
    monkeypatch.setattr(llm.settings, 'llm_provider', 'openrouter')
    monkeypatch.setattr(llm.settings, 'openai_api_key', 'unused-openai-key')
    monkeypatch.setattr(llm.settings, 'openrouter_api_key', '')
    assert not llm.configured()
    monkeypatch.setattr(llm.settings, 'openrouter_api_key', 'test-router-key')
    model = llm.chat_model()
    assert model.openai_api_key.get_secret_value() == 'test-router-key'
    assert model.openai_api_base == 'https://openrouter.ai/api/v1'


@pytest.mark.asyncio
@pytest.mark.parametrize('answer,accepted', [
    ('RAM temporarily stores data used by running programs.', True),
    ('Spacenet has this laptop in stock for 1000 TND.', False),
])
async def test_local_structured_action_keeps_validation(monkeypatch, answer, accepted):
    monkeypatch.setattr(llm.settings, 'llm_provider', 'ollama')

    class LocalModel:
        def with_structured_output(self, schema, **options):
            assert schema is shopping_agent.LocalShoppingDecision
            assert options['method'] == 'json_schema'
            return self

        async def ainvoke(self, messages):
            return {'raw': AIMessage(content=''), 'parsed': shopping_agent.LocalShoppingDecision(
                name='GeneralAnswer', arguments=shopping_agent.GeneralAnswer(answer=answer))}

    monkeypatch.setattr(shopping_agent, 'chat_model', lambda **kwargs: LocalModel())
    if accepted:
        action = await shopping_agent.choose_tool('What does RAM do?', 'en', {}, [], [])
        assert action.answer == answer
    else:
        with pytest.raises(ValueError, match='unverified merchant claim'):
            await shopping_agent.choose_tool('What does RAM do?', 'en', {}, [], [])
