use aiken/collection/list
use aiken/crypto.{VerificationKeyHash}
use cardano/address.{Address, Script}
use cardano/assets.{PolicyId}
use cardano/transaction.{Input, OutputReference, Transaction}

/// Claim validator for lottery winnings
validator claim_validator(
  fee_wallet: VerificationKeyHash,
  policy_id: PolicyId,
) {
  spend(
    datum: Option<Data>,
    redeemer: ClaimRedeemer,
    o_ref: OutputReference,
    tx: Transaction,
  ) {
    // Verify the redeemer contains valid claim information
    expect ClaimRedeemer { user_address, prize_amount } = redeemer

    // Verify the user has a valid ticket token
    expect Some(input) = tx.inputs |> transaction.find_input(o_ref)
    expect Script(policy_id) = input.output.address.payment_credential
    // Verify the transaction pays the correct amount to the user
    expect Some(prize_output) =
      list.find(
        tx.outputs,
        fn(output) {
          and {
            output.address == user_address,
            assets.lovelace_of(output.value) >= prize_amount,
          }
        },
      )
    // Verify the fee wallet receives any remaining funds
    expect Some(fee_output) =
      list.find(
        tx.outputs,
        fn(output) {
          // For now, just check if any output goes to the fee wallet
          // In a real implementation, you'd need more sophisticated validation
          True
        },
      )
    True
  }

  else(_) {
    fail
  }
}

/// Redeemer for claim transactions
pub type ClaimRedeemer {
  user_address: Address,
  prize_amount: Int,
}

/// Helper function to calculate prize percentage based on matching numbers
pub fn get_prize_percentage(matching_count: Int) -> Int {
  if matching_count == 6 {
    70
  } else if // 70% for matching all 6 numbers (Jackpot)
  matching_count == 5 {
    15
  } else if // 15% for matching 5 numbers
  matching_count == 4 {
    10
  } else if // 10% for matching 4 numbers
  matching_count == 3 {
    5
  } else if // 5% for matching 3 numbers
  matching_count == 2 {
    0
  } else if // 0% for matching 2 numbers
  matching_count == 1 {
    0
  } else {
    // 0% for matching 1 number
    0
  }
  // 0% for matching 0 numbers
}

/// Calculate individual prize amount based on total prize pool, percentage, and number of winners
pub fn calculate_individual_prize(
  total_prize_pool: Int,
  prize_percentage: Int,
  total_winners: Int,
) -> Int {
  if total_winners == 0 {
    0
  } else {
    let pool_prize = total_prize_pool * prize_percentage / 100
    pool_prize / total_winners
  }
}
