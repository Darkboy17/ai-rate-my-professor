from groq import Groq
import os
import json
from datetime import datetime, date
import pytz

class TokenTracker:
    def __init__(self, daily_limit=500000, usage_file="token_usage.json"):
        """
        Initialize TokenTracker with daily limit and usage file
        
        Args:
            daily_limit (int): Maximum tokens allowed per day
            usage_file (str): File to store usage data
        """
        self.daily_limit = daily_limit
        self.usage_file = usage_file
        self.usage_data = self.load_usage_data()

    def load_usage_data(self):
        """Load usage data from file or create new if doesn't exist"""
        try:
            with open(self.usage_file, 'r') as f:
                return json.load(f)
        except FileNotFoundError:
            return {"last_update": "", "daily_usage": 0}

    def save_usage_data(self):
        """Save usage data to file"""
        with open(self.usage_file, 'w') as f:
            json.dump(self.usage_data, f)

    def reset_if_new_day(self):
        """Reset token count if it's a new day"""
        current_date = datetime.now(pytz.UTC).date().isoformat()
        if self.usage_data["last_update"] != current_date:
            self.usage_data = {
                "last_update": current_date,
                "daily_usage": 0
            }
            self.save_usage_data()

    def update_usage(self, tokens_used):
        """Update token usage"""
        self.reset_if_new_day()
        self.usage_data["daily_usage"] += tokens_used
        self.save_usage_data()

    def get_remaining_tokens(self):
        """Get remaining tokens for the day"""
        self.reset_if_new_day()
        return max(0, self.daily_limit - self.usage_data["daily_usage"])

def check_token_usage(prompt, model="mixtral-8x7b-32768"):
    """
    Check token usage for a given prompt and model using Groq API
    
    Args:
        prompt (str): The input prompt to check
        model (str): The model name
    
    Returns:
        dict: Dictionary containing token usage information
    """
    try:
        # Initialize Groq client
        client = Groq(api_key=os.environ["GROQ_API_KEY"])
        
        # Make the API call
        response = client.chat.completions.create(
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model=model
        )
        
        # Extract token usage
        usage = {
            "prompt_tokens": response.usage.prompt_tokens,
            "completion_tokens": response.usage.completion_tokens,
            "total_tokens": response.usage.total_tokens
        }
        
        return usage
        
    except Exception as e:
        print(f"An error occurred: {str(e)}")
        return None

def main():
    # Initialize token tracker
    tracker = TokenTracker()
    
    # Example prompt
    prompt = "Tell me a short story about a cat."
    
    # Get token usage
    usage = check_token_usage(prompt)
    
    if usage:
        # Update token tracker with new usage
        tracker.update_usage(usage["total_tokens"])
        
        # Display results
        print("\nCurrent Query Token Usage:")
        print(f"Prompt tokens: {usage['prompt_tokens']}")
        print(f"Completion tokens: {usage['completion_tokens']}")
        print(f"Total tokens: {usage['total_tokens']}")
        
        print("\nDaily Token Status:")
        print(f"Total tokens used today: {tracker.usage_data['daily_usage']}")
        print(f"Remaining tokens for today: {tracker.get_remaining_tokens()}")
        print(f"Daily limit: {tracker.daily_limit}")

if __name__ == "__main__":
    main()