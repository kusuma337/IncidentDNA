
import asyncio
import os
import logging

from dotenv import load_dotenv
from band import Agent, configure_logging
from band.core.simple_adapter import SimpleAdapter

load_dotenv(override=True)

from backend.agent import analyze_incident

configure_logging()

logger = logging.getLogger(__name__)


class IncidentDNAAdapter(SimpleAdapter):

    async def on_message(
        self,
        msg,
        tools,
        history,
        participants_msg,
        contacts_msg,
        *,
        is_session_bootstrap,
        room_id,
    ):
        incident = msg.content.strip()

        if not incident:
            return

        sender_id = msg.sender_id

        print("Incident received from Band")
        print("Sender:", msg.sender_name)

        try:
            result = await asyncio.to_thread(
                analyze_incident,
                incident
            )

            analysis = result["analysis"]
            memories = result.get("memories_found", 0)

            reply = (
                "# IncidentDNA Analysis\n\n"
                f"**Retrieved memories:** {memories}\n\n"
                f"{analysis}\n\n"
                "---\n"
                "Powered by Hindsight + Groq"
            )

        except Exception:
            logger.exception("Incident analysis failed")

            reply = (
                "Incident analysis failed. "
                "Please try again."
            )

        try:
            await tools.send_message(
                content=reply,
                mentions=[sender_id]
            )

            print("Response sent to Band")

        except Exception:
            logger.exception("Band response delivery failed")
            raise


async def main():

    agent = Agent.create(
        adapter=IncidentDNAAdapter(),
        agent_id=os.environ["BAND_AGENT_ID"],
        api_key=os.environ["BAND_API_KEY"]
    )

    print("Starting IncidentDNA Band Agent...")

    await agent.run()


if __name__ == "__main__":
    asyncio.run(main())
