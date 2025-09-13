use aiken/collection/list
use aiken/primitive/bytearray
use cardano/assets.{PolicyId}
use cardano/transaction.{InlineDatum, Transaction}
use modules/types.{Cip68}
use modules/value

/// Simple NFT validator that works with contract addresses
validator contract_nft {
  mint(_redeemer: Void, policy_id: PolicyId, tx: Transaction) {
    // must mint exactly 1 NFT token
    expect [nft_token] = tx.mint |> value.to_pairs(policy_id)

    // must mint 1 NFT token, labelled:000643b0 (NFT label)
    expect Pair(nft_token_name, 1) = nft_token
    expect #"000643b0" = nft_token_name |> bytearray.take(4)

    // must send NFT to any address with CIP-68 inline datum
    // Find any output that contains our NFT token and has inline datum
    expect Some(nft_utxo) =
      list.find(
        tx.outputs,
        fn(output) {
          and {
            assets.quantity_of(output.value, policy_id, nft_token_name) == 1,
            when output.datum is {
              InlineDatum(_) -> True
              _ -> False
            },
          }
        },
      )
    expect InlineDatum(metadata) = nft_utxo.datum
    expect _: Cip68 = metadata

    True
  }

  else(_) {
    fail
  }
}
